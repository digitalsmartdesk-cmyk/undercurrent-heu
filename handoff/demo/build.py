"""Rebuild index.html from src/ (single self-contained file, as published).  python3 build.py"""
import pathlib
here = pathlib.Path(__file__).parent
r = here / 'src' if (here / 'src').exists() else here
tests, css, logic, logo = (r/'tests.js').read_text(), (r/'style.css').read_text(), (r/'logic.js').read_text(), (r/'logo.js').read_text()
html = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Notebook</title>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='6' fill='%23888f97'/%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Source+Serif+4:ital,wght@0,400;0,500;0,600;1,400&family=Work+Sans:wght@400;500;600&display=swap" rel="stylesheet">
<style>
{css}
</style>
</head>
<body>
<div id="app"></div>
<script>
'use strict';
{tests}
{logo}
{logic}
</script>
</body>
</html>"""
(here / 'index.html').write_text(html, encoding='utf-8')
print('wrote index.html', len(html), 'bytes')
