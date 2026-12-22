<?php
$escape = static fn (string $text): string => htmlspecialchars($text, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
$action = $uploading ? 'Upload' : ($installed ? 'Update' : 'Install');
?>
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title><?php echo $action; ?> CMS89</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#f1f5f4;color:#142d30;font:16px/1.5 system-ui,sans-serif}
main{max-width:42rem;margin:4vh auto;padding:clamp(1.3rem,5vw,3rem);background:white;border:1px solid #d5e0dc;border-radius:20px}
h1{font-size:2rem;line-height:1.15;letter-spacing:-.04em;margin:.6em 0 .25em}p{color:#486366;margin-top:.4em;overflow-wrap:anywhere}
header{display:flex;justify-content:space-between;color:#086558}strong{font-size:1.15rem;letter-spacing:-.035em}
fieldset{padding:1.4rem 0 0;margin:1.6rem 0 0;border:none;border-top:1px solid #d5e0dc;min-width:0}
legend,summary{font-weight:700}legend{padding-right:1rem}summary{cursor:pointer;color:#086558}
label{display:block;font-weight:550;font-size:.94rem;margin-bottom:1rem}
input,select,button{display:block;width:100%;margin-top:.35rem;border:1px solid #94aba9;border-radius:8px;padding:.7rem;font:inherit;background:white;color:inherit}
button{background:#086558;color:white;border:0;cursor:pointer;font-weight:650;padding:1rem}
:focus-visible{outline:3px solid #249b89;outline-offset:3px}
aside{padding:1rem;background:#fff2df;border-radius:8px;color:#81360f;overflow-wrap:anywhere}
div{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(12rem,100%),1fr));gap:0 1rem}
</style>
<main>
<header><strong>CMS89</strong><span><?php echo $zip ? 'Version '.$escape($release['version']) : 'Composer'; ?></span></header>
<h1><?php echo $uploading ? 'Upload a release' : ($installed ? 'Finish your update' : 'Set up your site'); ?></h1>
<p><?php echo $escape($url); ?></p>
<?php if ($issues) { ?>
<aside><?php foreach ($issues as $issue) { ?><?php echo $escape($issue); ?><br><?php } ?></aside>
<?php } else { ?>
<?php if ($error) { ?><aside role="alert"><?php echo $escape($error); ?></aside><?php } ?>
<form method="post" action="/setup" enctype="multipart/form-data">
<fieldset>
<legend>Site ownership</legend>
<label>Key from var/setup.key<input type="password" name="key" autocomplete="off" minlength="32" required></label>
</fieldset>
<?php if ($uploading) { ?>
<p>Back up your files and database together before continuing. Use the ZIP and SHA-256 checksum from the official CMS89 release.</p>
<label>cms89.zip<input type="file" name="release" accept=".zip" required></label>
<label>Release SHA-256<input name="checksum" pattern="[a-fA-F0-9]{64}" required></label>
<p>After verification, enter your key again to finish the update.</p>
<?php } elseif ($installed) { ?>
<p>Keep a full backup of your site and database. Continuing applies pending migrations and brings the site back online.</p>
<?php } else { ?>
<?php if (!is_file($state)) { ?>
<fieldset>
<legend>Database</legend>
<label>Storage<select name="driver">
<?php foreach ($drivers as $id => $label) { ?><option value="<?php echo $id; ?>"><?php echo $label; ?></option><?php } ?>
</select></label>
<details <?php echo isset($drivers['sqlite']) ? '' : 'open'; ?>>
<summary>MySQL and PostgreSQL connection</summary>
<p>Use an empty database. Leave these fields alone for SQLite.</p>
<div>
<label>Host<input name="host" value="localhost"></label>
<label>Port<input type="number" name="port" placeholder="Default"></label>
</div>
<label>Database name<input name="dbname"></label>
<label>Username<input name="user" autocomplete="off"></label>
<label>Database password<input type="password" name="dbpassword" autocomplete="off"></label>
</details>
</fieldset>
<?php } else { ?><p>Continuing with the database from your previous attempt.</p><?php } ?>
<fieldset>
<legend>Website</legend>
<label>Site name<input name="name" maxlength="100" required></label>
<div>
<label>Language<select name="language"><option value="en">English</option><option value="fr">Français</option></select></label>
<label>Time zone<select name="timezone">
<?php foreach (DateTimeZone::listIdentifiers() as $zone) { ?><option <?php echo 'UTC' === $zone ? 'selected' : ''; ?>><?php echo $escape($zone); ?></option><?php } ?>
</select></label>
</div>
</fieldset>
<fieldset>
<legend>Administrator</legend>
<label>Email address<input name="email" type="email" autocomplete="username" required></label>
<label>Password (at least 12 characters)<input type="password" name="password" minlength="12" autocomplete="new-password" required></label>
<label>Confirm password<input type="password" name="confirm" autocomplete="new-password" required></label>
</fieldset>
<?php } ?>
<button><?php echo $action; ?> CMS89</button>
</form>
<?php } ?>
</main>
</html>
