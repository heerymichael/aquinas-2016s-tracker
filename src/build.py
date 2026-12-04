import base64, os, sys
d = os.path.dirname(os.path.abspath(__file__))
shell = '''<!doctype html>
<html lang="en-GB">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="theme-color" content="#0B0E14">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-status-bar-style" content="black">
  <meta name="apple-mobile-web-app-title" content="Aquinas U11">
  <title>Aquinas U11</title>
  <link rel="manifest" href="manifest.json">
  <link rel="apple-touch-icon" href="icon-180.png">
  <link rel="icon" type="image/png" href="icon-192.png">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>
%CSS%
</style>
</head>
<body>
  <div id="app"></div>
<script>
%JS%
</script>
  <script>
    if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
      window.addEventListener('load', function () {
        navigator.serviceWorker.register('sw.js').catch(function () {});
      });
    }
  </script>
</body>
</html>
'''
css = open(f'{d}/styles.css').read()
js = open(f'{d}/app.js').read()
logo = 'data:image/png;base64,' + base64.b64encode(open(f'{d}/logo.png', 'rb').read()).decode()
js = js.replace('src="logo.png"', 'src="' + logo + '"').replace('</script', '<\\/script')
out = shell.replace('%CSS%', css).replace('%JS%', js)
open(os.path.join(d, "..", "index.html"), "w").write(out)
print('bundled', len(out))
