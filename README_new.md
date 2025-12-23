## xAppskit – Lokale Nutzung im JWTC Repository

xAppskit ist eine interne Atlaskit basierte Komponenten- und Utility-Bibliothek, die direkt innerhalb des JWTC-Repositories konsumiert wird.

---

### 1. Ziel & Konzept

- Gemeinsamer UI-Baukasten für wiederkehrende Patterns (Picker, Editor, Tabellen, Modals, Wizard-Komponenten, Utilities).
- Zentraler Einstiegspunkt: `xappskit/src/xappskit-module.js` bündelt Exporte.
- Konsumiert wird über den Alias `@local/xappskit` anstatt langer relativer Pfade.

Beispiel:

```js
import {RunAsField, ExpressionEditorInForm, parsingModes, InfoBox} from '@local/xappskit';
```

---

### 2. Voraussetzungen

- Node Version (per `.nvmrc`):

```bash
nvm use
```

- Abhängigkeiten installieren:

```bash
npm install
```

---

### 3. Alias-Konfiguration

Webpack (Beispiel in einer `webpack.config.js` im konsumierenden Teil):

```js
const path = require('path');
module.exports = {
	// ...existing config...
	resolve: {
		alias: {
			// react erzwingen (Single Instance)
			'react': path.resolve(__dirname, 'node_modules/react'),
			'react-dom': path.resolve(__dirname, 'node_modules/react-dom')
		}
	}
};
```

---

### 4. Exporte & Struktur

- Datei: `xappskit/src/xappskit-module.js`
- Alles was darüber konsumiert werden soll muss dort explizit exportiert sein.
- Änderungen an Komponenten erfordern ggf. Anpassungen von Typdefinitionen (siehe `types/`).

Typischer Ablauf beim Hinzufügen einer neuen Komponente:

1. Ordner unter `xappskit/src/components/<neueKomponente>` erstellen.
2. Implementierung + Styles + ggf. Tests.
3. Export in `xappskit-module.js` ergänzen:

```js
export {default as NeueKomponente} from './components/neueKomponente/NeueKomponente';
```

4. (Falls nötig) Typen generieren oder anpassen (Build-Skripte beachten).

---

### 6. Entwicklung & Workflow

1. Start Dev-Server (z.B. im konsumierenden Projektteil):

```bash
npm run start
```

2. Änderungen an Komponenten in `xappskit/src/...` vornehmen – dank Alias direkt verfügbar.
3. Falls Caching Probleme auftreten: Dev-Server neu starten oder ggf. `rm -rf node_modules/.cache` (abhängig vom Aufbau).
4. Linting / Tests (im xappskit Ordner):

```bash
cd xappskit
npm run linter
npm test
```

Storybook (falls im Einsatz) lokal starten:

```bash
npm run storybook
```

---

### 7. Testen

- Unit / Integration Tests im jeweiligen Projektbereich.
- Für xAppskit: Tests liegen unter `xappskit/tests/__tests__` (Struktur beibehalten).
- Achte bei Tests auf korrekte Mocking-Strategien für Atlaskit & Redux Store.

Empfehlung: Beim Hinzufügen komplexer Komponenten minimalen Smoke-Test + Interaktions-Test ergänzen.

---