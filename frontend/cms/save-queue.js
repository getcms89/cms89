// JSON columns can reorder object keys. Array order still matters for blocks and taxonomy.
function sameJson(left, right) {
    if (left === right) return true;
    if (!left || !right || typeof left !== 'object' || typeof right !== 'object') return false;
    if (Array.isArray(left) !== Array.isArray(right)) return false;
    const keys = Object.keys(left);
    return (
        keys.length === Object.keys(right).length &&
        keys.every((key) => Object.hasOwn(right, key) && sameJson(left[key], right[key]))
    );
}

// One in-flight save, with a follow-up save for edits made during the request.
// The same version is never sent concurrently by this editor instance.
export class SaveQueue {
    // A draft that opens with content nobody has saved yet (unsaved) starts dirty.
    constructor({
        read,
        send,
        reload,
        version,
        unsaved = false,
        onSaving = () => {},
        onSaved = () => {},
        onError = () => {},
    }) {
        Object.assign(this, { read, send, reload, version, onSaving, onSaved, onError });
        this.saved = unsaved ? null : JSON.stringify(read());
        this.running = null;
        this.blocked = false;
        this.unconfirmed = null;
    }

    get dirty() {
        return this.unconfirmed !== null || JSON.stringify(this.read()) !== this.saved;
    }

    acceptCurrent() {
        this.saved = JSON.stringify(this.read());
    }

    flush() {
        if (this.running) return this.running;
        this.running = this.run().finally(() => {
            this.running = null;
        });
        return this.running;
    }

    async reconcile() {
        const sent = this.unconfirmed;
        let current;
        try {
            current = await this.reload();
        } catch (error) {
            if (error.status !== 404 || this.version !== 0) throw error;
        }
        if (!current || current.version === this.version) {
            this.unconfirmed = null;
            if (!this.dirty) this.onSaved(current, this.read());
            return;
        }
        // Only acknowledge the exact write whose response went missing.
        if (
            // New content can start above one after a deletion or restore.
            (this.version === 0
                ? !Number.isSafeInteger(current.version) || current.version < 1
                : current.version !== this.version + 1) ||
            !Object.keys(sent).every((key) => sameJson(current[key], sent[key]))
        ) {
            throw Object.assign(new Error('The saved draft changed. Review it before saving again.'), { status: 409 });
        }
        this.version = current.version;
        this.saved = JSON.stringify(sent);
        this.unconfirmed = null;
        this.onSaved(current, sent);
    }

    async run() {
        if (this.blocked) throw new Error('Resolve the conflict before saving.');
        while (this.dirty) {
            this.onSaving();
            try {
                if (this.unconfirmed && this.reload) {
                    await this.reconcile();
                    if (!this.dirty) return;
                    this.onSaving();
                }
                const draft = structuredClone(this.read());
                const serialized = JSON.stringify(draft);
                this.unconfirmed = draft;
                const result = await this.send({ ...draft, version: this.version });
                this.unconfirmed = null;
                this.version = result.version;
                this.saved = serialized;
                this.onSaved(result, draft);
            } catch (error) {
                if (error.status === 409 || error.status === 404) this.blocked = true;
                this.onError(error);
                throw error;
            }
        }
    }
}
