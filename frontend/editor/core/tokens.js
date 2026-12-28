import { common, createLowlight } from 'lowlight';
const highlighter = createLowlight(common);
export function tokens(source, language, emit) {
    function walk(node, classes = []) {
        if (node.type === 'text') emit(node.value, classes.join(' '));
        else for (const child of node.children) walk(child, classes.concat(node.properties?.className || []));
    }
    if (language && highlighter.registered(language) && source.length < 100000)
        walk(highlighter.highlight(language, source));
    else emit(source, '');
}
