# Pokémon Quiz

Een eenvoudige multiple-choice quiz: er verschijnt een Pokémon-plaatje en je kiest
uit vier knoppen wie het is. Bedoeld voor kinderen — grote knoppen, vrolijke
kleuren, en directe feedback.

## Spelen (lokaal)

Omdat het spel uit plain HTML/CSS/JS bestaat, kun je gewoon `index.html` openen
in een browser. Sommige browsers laden externe afbeeldingen netter als je het
via een mini-webserver opent:

```powershell
# In de projectmap
python -m http.server 8000
# en open http://localhost:8000
```

## Hosten op GitHub Pages

1. Maak een nieuwe (lege) repository aan op GitHub, bijvoorbeeld `pokemon-quiz`.
2. Push de inhoud van deze map naar de `main` branch:

   ```powershell
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/<jouw-username>/pokemon-quiz.git
   git push -u origin main
   ```

3. Ga in de repo op GitHub naar **Settings → Pages**.
4. Bij **Build and deployment** kies je:
   - **Source**: `Deploy from a branch`
   - **Branch**: `main` / `/ (root)`
5. Klik **Save**. Na een halve minuut staat het spel op
   `https://<jouw-username>.github.io/pokemon-quiz/`.

## Hoe het werkt

- `pokemon-data.js` bevat de lijst van alle 1025 Pokémon-species (ID + Nederlandse
  weergavenaam) — opgehaald van [PokéAPI](https://pokeapi.co/).
- `script.js` kiest elke ronde willekeurig 1 goed antwoord en 3 fout, laadt het
  plaatje vanaf de officiële PokéAPI sprite-CDN, en pre-laadt de volgende vraag
  alvast.
- `style.css` zorgt voor een kindvriendelijke, mobiel-vriendelijke layout.

## Bediening

- Klikken/tikken op een antwoordknop.
- Toetsenbord: `1`–`4` voor de antwoorden, `Enter`/`Spatie` voor *Volgende*.

## Credits

Pokémon-namen en afbeeldingen via [PokéAPI](https://pokeapi.co/). Pokémon is
eigendom van Nintendo / Game Freak / The Pokémon Company.
