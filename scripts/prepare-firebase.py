import glob
import os

js_files = glob.glob(".output/public/assets/index-*.js")
css_files = glob.glob(".output/public/assets/styles-*.css")

if js_files and css_files:
    js_name = os.path.basename(js_files[0])
    css_name = os.path.basename(css_files[0])
    
    html = f"""<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Annapoorna Mithai — Heritage sweets & savouries from Madurai</title>
    <meta name="description" content="Handmade sweets and gift hampers, crafted fresh daily in Madurai." />
    <link rel="icon" type="image/png" href="/1.png" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400..900;1,400..900&family=Plus+Jakarta+Sans:ital,wght@0,300..800;1,300..800&display=swap" rel="stylesheet" />
    <link rel="stylesheet" href="/assets/{css_name}" />
    <script>
      window.$_TSR = window.$_TSR || {{
        buffer: [],
        initialized: true,
        h: function() {{}},
        cleanScripts: function() {{}},
        router: {{
          matches: [],
          manifest: {{ routes: {{}} }},
          dehydratedData: {{}},
          lastMatchId: ""
        }}
      }};
    </script>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/assets/{js_name}"></script>
  </body>
</html>"""
    
    with open(".output/public/index.html", "w") as f:
        f.write(html)
    print(f"Prepared Firebase index.html with JS: {js_name}, CSS: {css_name}")
