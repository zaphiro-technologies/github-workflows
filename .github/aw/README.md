# Verifiche AI Issue Triage

Questa PR pubblica le correzioni CI e gli strumenti di verifica indipendenti
dalla configurazione OpenAI WIF ancora da confermare.

La migrazione gh-aw a Codex resta nel workspace locale: sorgente agentico, lock
generato, actions-lock e test del relativo contratto non fanno parte di questi
commit. Non attivare il workflow agentico legacy come alternativa a Codex.
Nessuna inferenza Copilot è prevista o richiesta da questi controlli.

## Verifiche pubblicate

| Strumento                  | Versione verificata           |
| -------------------------- | ----------------------------- |
| actionlint                 | `1.7.12`                      |
| ShellCheck                 | `0.11.0`                      |
| yamllint                   | `1.38.0`                      |
| Espressioni GitHub Actions | `@actions/expressions 0.3.62` |
| Linkspector                | `0.5.6`                       |

```bash
actionlint .github/workflows/test-codex-wif.yaml
uv tool run --from yamllint==1.38.0 yamllint -s -c .github/aw/yamllint-actions.yml .github/workflows/test-codex-wif.yaml .github/actionlint.yaml .github/config/.licenserc.yaml .github/config/.linkspector.yml
npm install --prefix /tmp/triage-validation --ignore-scripts @actions/expressions@0.3.62
node .github/aw/test-triage-triggers.mjs /tmp/triage-validation/node_modules/@actions/expressions/dist/index.js
linkspector check -c .github/config/.linkspector.yml
git diff --check
```

La matrice contiene 44 fixture: comprende il rifiuto di uno SHA successivo a
quello già provato. Lo smoke test è congelato al commit
`7cdaf36fd9db4f69a3723b23aff6a440137543ae`: i nuovi push saltano il job prima di
checkout, accesso ai secret e avvio di Codex. Il run riuscito non va ripetuto
per queste correzioni CI.

Il profilo YAML abilita controlli strutturali ed è complementare allo schema
GitHub di actionlint. Non contiene ignore per file o messaggi. La configurazione
Linkspector include esplicitamente le directory nascoste del triage. Il suo
fallback browser richiede un sandbox Chrome funzionante; non modificare le
impostazioni di sicurezza dell'host per eseguire verifiche locali.

## Test offline del detector upstream

Il test aggiuntivo importa i parser ufficiali, senza modificare il detector:

```bash
node .github/aw/test-triage-detector.cjs /path/to/gh-aw-v1.4.8/actions/setup/js
```

Verifica nove casi con file temporanei reali, senza rete o credenziali. Il pin
`v1.4.8` qui identifica il codice sotto test, non una migrazione pubblicata del
workflow agentico.

Il [report](codex-wif-test-report.md) distingue risultati pubblicati e verifiche
del workspace. Le [condizioni per completare WIF](openai-wif-report.md) restano
da soddisfare prima della pubblicazione della migrazione.
