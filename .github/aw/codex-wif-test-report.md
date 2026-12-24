# AI Issue Triage: consolidamento Codex e OpenAI WIF

Data: 24 dicembre 2026. PR: [github-workflows #336][pr]. Branch:
`331-feature-automated-triage-of-issues`.

## Pubblicazione selettiva sulla PR #336

Questa sezione riguarda la pubblicazione autorizzata, successiva all'audit
locale riportato più avanti. I commit contengono le correzioni CI e gli
strumenti indipendenti dalla configurazione WIF ancora non verificata.

La migrazione gh-aw resta soltanto nel workspace: sorgente Markdown, lock e
actions-lock sono conservati insieme, con i test specifici del contratto WIF. La
coppia sorgente/lock del branch pubblicato rimane invariata rispetto a
`7cdaf36fd9db4f69a3723b23aff6a440137543ae`. Il motore agentico legacy del branch
non è una soluzione operativa e non viene eseguito come fallback.

Lo smoke riuscito è congelato a quello SHA con una guardia prima di qualsiasi
step: i nuovi push non richiedono secret e non eseguono Codex. La matrice delle
espressioni aggiunge il caso di rifiuto del nuovo SHA: **44 fixture passate**.
Non sono incluse le correzioni dei 34 problemi actionlint estranei alla PR. Le
copie pubblicate di README e report WIF descrivono soltanto i prerequisiti; le
versioni complete del workspace e i file bloccati sono preservati localmente.

La verifica della vista pubblicabile, che conserva il lock legacy, rileva due
diagnostiche preesistenti di actionlint sulla permission `copilot-requests`. La
migrazione locale le elimina, ma resta non pubblicabile. Non sono state aggiunte
esclusioni Copilot né modificati manualmente i lock. Il workflow di test e i
file modificati passano i controlli; la validazione remota distinguerà questi
rilievi legacy dalle eventuali regressioni nuove.

Commit preparati dopo la revisione finale:

| Commit                                     | Scopo                                                          |
| ------------------------------------------ | -------------------------------------------------------------- |
| `27603b0815bd3ae83a16de20cb61600d908d279b` | test(ci): freeze the successful Codex WIF smoke revision       |
| `a72419b0f0e3dc1b3f99d70485bc97ff6f1f4277` | fix(ci): validate triage documentation and repository licenses |

Stato della pubblicazione: contenuto validato, in attesa del primo push. Gli SHA
e gli esiti CI verranno aggiunti dopo il push e il completamento dei check. Il
singolo warning upstream riguarda la migrazione locale conservata, non una nuova
configurazione attivata sul branch.

## Stato e modifiche

È stato aggiunto [test-codex-wif.yaml](../workflows/test-codex-wif.yaml), un
workflow GitHub Actions tradizionale, indipendente da gh-aw. I controlli locali
dei workflow Codex passano; i rilievi preesistenti sul resto del repository sono
distinti nel consolidamento seguente. **Autenticazione WIF e inferenza OpenAI
tramite Codex sono riuscite su GitHub.**

- Commit iniziale dedicato al test: `ce4c1e5d019227d7ac2067dce96f5dd68e4fa07b`.
- Commit della correzione del filtro, effettivamente testato:
  [`7cdaf36fd9db4f69a3723b23aff6a440137543ae`][tested-commit].
- [Run Test Codex WIF #3][successful-run]: **success**.
- [Job analyze][successful-job]: **success**.
- Modello effettivo: **`gpt-6-luna`**, effort `low`; CLI **`0.172.0`**.
- Risposta JSON valida, con tutti i campi richiesti non vuoti, **141 parole** di
  analisi e i tre percorsi attesi in `inspected_files`.

Il workflow agentico centrale è migrato separatamente **soltanto in locale**,
con Codex e WIF, ID da `vars` e un'audience URI di test non verificata per
Zaphiro, descritti nel [report di integrazione](openai-wif-report.md). Questo
smoke test resta indipendente e usa i secret esistenti per verificare il
percorso codex-action. Testo del prompt centrale, Graphify, GitHub App,
allowlist e safe outputs sono preservati. Il solo reflow del prompt è allineato
al formatter CI. Non sono stati modificati event-handler, secret o
configurazioni esterne. Non sono state create API key o nuove PR e non è stato
fatto merge. I due commit pubblicati dall'agente modificano soltanto il workflow
di test. Tra essi License Bot ha inserito automaticamente intestazioni di
licenza nel test e nel vecchio lock remoto. Quel commit è stato integrato senza
force push. Le modifiche gh-aw locali sono state ripristinate e confrontate byte
per byte con la copia precedente, senza includerle nei commit pubblicati. Questo
report aggiornato resta locale insieme alla migrazione gh-aw. Il vecchio engine
del workflow agentico remoto non è stato sostituito da questi commit, come
richiesto per isolare il test. Non è invocato né usato come fallback dal nuovo
workflow; la configurazione Codex gh-aw resta nel workspace.

## Audit finale di lint e validazione

Questo aggiornamento sostituisce le precedenti indicazioni sui cinque warning.
HEAD e branch sono invariati; nessun commit, push, merge, intervento sui secret
o nuovo run WIF. Le configurazioni WIF provvisorie restano soltanto locali.

### Cinque warning strict: prima e dopo

| ID e diagnostica                     | Causa e impatto                                                                                                                                                              | Correzione nel sorgente                                                                                  | Prima → dopo / motivo residuo                                                        |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| W1, cooldown `codex@0.172.0`         | Il client gh-aw usa l'header npm `application/vnd.npm.install-v1+json`, che omette `time`; il parser cerca proprio quel campo. L'età non è quindi verificata automaticamente | Esplicitato `engine.cooldown: 3`; pin mantenuto e timestamp verificato con metadata pubblico completo    | 1 → 1, limite upstream riprodotto; nessuna disabilitazione del cooldown              |
| W2, dispatch senza job-discriminator | La regola avvisa sulla coda condivisa, senza distinguere la serializzazione intenzionale delle issue diagnostiche                                                            | `concurrency.job-discriminator: ${{ github.run_id }}` esplicita l'identità di ogni run dove applicabile  | 1 → 0; la coda conclusion rimane intenzionalmente condivisa, FIFO e non cancellabile |
| W3, obfuscation in activation        | Espressione contenente il solo literal vuoto, usata per aggirare il difetto di serializzazione di `engine.env`                                                               | Stringa vuota dichiarata in `env` del workflow e riferimento `${{ env.COPILOT_GITHUB_TOKEN }}` nel probe | 1 → 0; il valore effettivo è ancora vuoto, senza accesso a secret                    |
| W4, obfuscation nell'agente          | Stessa espressione vuota propagata dal compilatore                                                                                                                           | Stesso riferimento al valore globale esplicito                                                           | 1 → 0; nessun token o fallback Copilot                                               |
| W5, obfuscation nel detector         | Stessa espressione vuota ereditata dall'engine                                                                                                                               | Stesso riferimento al valore globale esplicito                                                           | 1 → 0; autenticazione OpenAI WIF invariata                                           |

Il compilatore ufficiale produce quindi **un solo warning, upstream**, sia in
compile sia in validate strict. Nessuna regola è soppressa. La release npm
`@openai/codex@0.172.0` risulta pubblicata a `2026-11-24T00:09:39.503Z`, oltre
30 giorni prima della verifica: supera i tre giorni richiesti. La risposta
abbreviata non contiene `time`, quella completa lo contiene. Non sono stati
intercettati o alterati request, registry, DNS, binario o trust policy per far
passare il compilatore.

La correzione upstream proposta è richiedere metadata completo per questa
verifica e mantenere il parser dei timestamp. Il sorgente interessato è
[engine_release_cooldown.go alla v1.4.8](https://github.com/github/gh-aw/blob/v1.4.8/pkg/workflow/engine_release_cooldown.go).
Questo limite non richiede Federico e non si risolve impostando cooldown a zero.
Se si cambia il pin CLI, va ripetuto il controllo reale dell'età.

Il confronto dei lock prima/dopo conferma che il gruppo conclusion resta
`gh-aw-conclusion-ai-issue-triage`, con `queue: max` e
`cancel-in-progress: false`. Il compilatore lo conserva per impedire duplicati
nel reporting condiviso degli errori. Non è stato disabilitato quel reporting
per ottenere una diversa concorrenza. I test ora verificano anche questa
proprietà e il valore vuoto del probe in tutti i punti rilevanti.

### Le 34 diagnostiche actionlint, classificate singolarmente

La stabile più recente è ancora
[actionlint v1.7.12](https://github.com/rhysd/actionlint/releases/tag/v1.7.12),
ricontrollata tramite `releases/latest`. Nessuna stabile successiva risolve i
quattro campi nuovi emessi da gh-aw. Le **34 diagnostiche preesistenti sono
tutte ShellCheck**, su nove workflow estranei alla #336; nessuna riguarda un
lock generato o l'OIDC del triage.

| Gruppo                                  | Occorrenze | Valutazione                                                                                           |
| --------------------------------------- | ---------- | ----------------------------------------------------------------------------------------------------- |
| SC2086, file comando runner non quotati | 16         | Fragilità reale ma normalmente a basso rischio: percorsi del runner da passare come un solo argomento |
| SC2086, URL GitHub non quotato          | 4          | Quattro espansioni nella stessa URL; quoting dell'URL intera                                          |
| SC2086, path deployment non quotato     | 2          | Possibile splitting/globbing del path                                                                 |
| SC2086, fallback BSD date               | 4          | Argomento `-v` non quotato; il ramo GNU è già quotato                                                 |
| SC2086, sed e aritmetica                | 2          | Programma sed da quotare; calcolo di numero di riga da fare con aritmetica shell                      |
| SC2034                                  | 2          | Assegnazioni realmente inutilizzate, senza impatto WIF                                                |
| SC2016                                  | 4          | Falsi positivi: `$owner`, `$repo` e `$cursor` sono variabili GraphQL che devono restare letterali     |

Nella tabella: riga del file YAML e colonna relativa allo script analizzato da
ShellCheck. Tutte le righe hanno esito **aperta → invariata nel repository**
perché estranee alla PR; sono proposte correzioni separate e circoscritte. Una
copia temporanea con le sole proposte passa actionlint/ShellCheck con zero
diagnostiche. Non sono stati eseguiti deployment, release o automazioni di
housekeeping per provarle. Il patch non applicato è disponibile soltanto in
`/tmp/github-workflows-lint-review/actionlint-followups.patch`.

| ID  | File:riga, colonna script           | Codice e causa                                                      | Correzione separata proposta                                                                                                                      | Esito                                    |
| --- | ----------------------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| A01 | `add-to-project.yaml:250`, col. 11  | SC2086: quoting URL: rischio reale di splitting/globbing            | Quotare l’intero URL "/orgs/$OWNER/teams/$TEAM/repos/$OWNER/$REPO" in una PR Project Management separata.                                         | Aperta → invariata; copia proposta passa |
| A02 | `add-to-project.yaml:250`, col. 24  | SC2086: quoting URL: rischio reale di splitting/globbing            | Quotare l’intero URL "/orgs/$OWNER/teams/$TEAM/repos/$OWNER/$REPO" in una PR Project Management separata.                                         | Aperta → invariata; copia proposta passa |
| A03 | `add-to-project.yaml:250`, col. 36  | SC2086: quoting URL: rischio reale di splitting/globbing            | Quotare l’intero URL "/orgs/$OWNER/teams/$TEAM/repos/$OWNER/$REPO" in una PR Project Management separata.                                         | Aperta → invariata; copia proposta passa |
| A04 | `add-to-project.yaml:250`, col. 43  | SC2086: quoting URL: rischio reale di splitting/globbing            | Quotare l’intero URL "/orgs/$OWNER/teams/$TEAM/repos/$OWNER/$REPO" in una PR Project Management separata.                                         | Aperta → invariata; copia proposta passa |
| A05 | `approve-and-merge.yaml:98`, col. 3 | SC2034: assegnazione inutilizzata reale                             | Eliminare la sola assegnazione inutilizzata dopo verifica del workflow in una PR separata.                                                        | Aperta → invariata; copia proposta passa |
| A06 | `deployment.yaml:85`, col. 38       | SC2086: quoting file comando runner: fragilità reale, basso rischio | Quotare "$GITHUB_ENV", "$GITHUB_OUTPUT" o "$GITHUB_STEP_SUMMARY" in una PR CI condivisa separata.                                                 | Aperta → invariata; copia proposta passa |
| A07 | `deployment.yaml:89`, col. 26       | SC2086: quoting file comando runner: fragilità reale, basso rischio | Quotare "$GITHUB_ENV", "$GITHUB_OUTPUT" o "$GITHUB_STEP_SUMMARY" in una PR CI condivisa separata.                                                 | Aperta → invariata; copia proposta passa |
| A08 | `deployment.yaml:112`, col. 56      | SC2086: quoting file comando runner: fragilità reale, basso rischio | Quotare "$GITHUB_ENV", "$GITHUB_OUTPUT" o "$GITHUB_STEP_SUMMARY" in una PR CI condivisa separata.                                                 | Aperta → invariata; copia proposta passa |
| A09 | `deployment.yaml:135`, col. 61      | SC2086: quoting path: rischio reale di splitting/globbing           | Usare "kubernetes/$first_cluster/values-platforms.yaml" in una PR deployment separata.                                                            | Aperta → invariata; copia proposta passa |
| A10 | `deployment.yaml:137`, col. 20      | SC2086: quoting path: rischio reale di splitting/globbing           | Usare "kubernetes/$first_cluster/values-platforms.yaml" in una PR deployment separata.                                                            | Aperta → invariata; copia proposta passa |
| A11 | `deployment.yaml:174`, col. 40      | SC2086: quoting file comando runner: fragilità reale, basso rischio | Quotare "$GITHUB_ENV", "$GITHUB_OUTPUT" o "$GITHUB_STEP_SUMMARY" in una PR CI condivisa separata.                                                 | Aperta → invariata; copia proposta passa |
| A12 | `golang.yaml:290`, col. 8           | SC2086: quoting file comando runner: fragilità reale, basso rischio | Quotare "$GITHUB_ENV", "$GITHUB_OUTPUT" o "$GITHUB_STEP_SUMMARY" in una PR CI condivisa separata.                                                 | Aperta → invariata; copia proposta passa |
| A13 | `js.yaml:218`, col. 8               | SC2086: quoting file comando runner: fragilità reale, basso rischio | Quotare "$GITHUB_ENV", "$GITHUB_OUTPUT" o "$GITHUB_STEP_SUMMARY" in una PR CI condivisa separata.                                                 | Aperta → invariata; copia proposta passa |
| A14 | `manage-issues.yaml:102`, col. 11   | SC2016: falso positivo ShellCheck: variabile GraphQL                | Conservare apici singoli GraphQL; eventuale direttiva SC2016 solo sulla singola assegnazione QUERY in una PR separata.                            | Aperta → invariata; copia proposta passa |
| A15 | `manage-issues.yaml:139`, col. 11   | SC2016: falso positivo ShellCheck: variabile GraphQL                | Conservare apici singoli GraphQL; eventuale direttiva SC2016 solo sulla singola assegnazione QUERY in una PR separata.                            | Aperta → invariata; copia proposta passa |
| A16 | `manage-issues.yaml:186`, col. 5    | SC2034: assegnazione inutilizzata reale                             | Eliminare la sola assegnazione inutilizzata dopo verifica del workflow in una PR separata.                                                        | Aperta → invariata; copia proposta passa |
| A17 | `manage-issues.yaml:219`, col. 117  | SC2086: quoting BSD date: rischio reale di splitting                | Quotare l’intero argomento -v, ad esempio "-v-${STALE_DAYS}d" / "-v+${ITERATION_DURATION}d", con test dei valori in una PR housekeeping separata. | Aperta → invariata; copia proposta passa |
| A18 | `manage-issues.yaml:96`, col. 85    | SC2086: quoting BSD date: rischio reale di splitting                | Quotare l’intero argomento -v, ad esempio "-v-${STALE_DAYS}d" / "-v+${ITERATION_DURATION}d", con test dei valori in una PR housekeeping separata. | Aperta → invariata; copia proposta passa |
| A19 | `manage-issues.yaml:279`, col. 115  | SC2086: quoting BSD date: rischio reale di splitting                | Quotare l’intero argomento -v, ad esempio "-v-${STALE_DAYS}d" / "-v+${ITERATION_DURATION}d", con test dei valori in una PR housekeeping separata. | Aperta → invariata; copia proposta passa |
| A20 | `manage-issues.yaml:85`, col. 96    | SC2086: quoting BSD date: rischio reale di splitting                | Quotare l’intero argomento -v, ad esempio "-v-${STALE_DAYS}d" / "-v+${ITERATION_DURATION}d", con test dei valori in una PR housekeeping separata. | Aperta → invariata; copia proposta passa |
| A21 | `manage-issues.yaml:364`, col. 11   | SC2016: falso positivo ShellCheck: variabile GraphQL                | Conservare apici singoli GraphQL; eventuale direttiva SC2016 solo sulla singola assegnazione QUERY in una PR separata.                            | Aperta → invariata; copia proposta passa |
| A22 | `manage-issues.yaml:338`, col. 11   | SC2016: falso positivo ShellCheck: variabile GraphQL                | Conservare apici singoli GraphQL; eventuale direttiva SC2016 solo sulla singola assegnazione QUERY in una PR separata.                            | Aperta → invariata; copia proposta passa |
| A23 | `new-release.yaml:53`, col. 40      | SC2086: quoting file comando runner: fragilità reale, basso rischio | Quotare "$GITHUB_ENV", "$GITHUB_OUTPUT" o "$GITHUB_STEP_SUMMARY" in una PR CI condivisa separata.                                                 | Aperta → invariata; copia proposta passa |
| A24 | `new-release.yaml:65`, col. 35      | SC2086: quoting file comando runner: fragilità reale, basso rischio | Quotare "$GITHUB_ENV", "$GITHUB_OUTPUT" o "$GITHUB_STEP_SUMMARY" in una PR CI condivisa separata.                                                 | Aperta → invariata; copia proposta passa |
| A25 | `new-release.yaml:71`, col. 27      | SC2086: quoting file comando runner: fragilità reale, basso rischio | Quotare "$GITHUB_ENV", "$GITHUB_OUTPUT" o "$GITHUB_STEP_SUMMARY" in una PR CI condivisa separata.                                                 | Aperta → invariata; copia proposta passa |
| A26 | `new-release.yaml:75`, col. 53      | SC2086: quoting file comando runner: fragilità reale, basso rischio | Quotare "$GITHUB_ENV", "$GITHUB_OUTPUT" o "$GITHUB_STEP_SUMMARY" in una PR CI condivisa separata.                                                 | Aperta → invariata; copia proposta passa |
| A27 | `python.yaml:243`, col. 8           | SC2086: quoting file comando runner: fragilità reale, basso rischio | Quotare "$GITHUB_ENV", "$GITHUB_OUTPUT" o "$GITHUB_STEP_SUMMARY" in una PR CI condivisa separata.                                                 | Aperta → invariata; copia proposta passa |
| A28 | `release-notes.yaml:128`, col. 59   | SC2086: quoting file comando runner: fragilità reale, basso rischio | Quotare "$GITHUB_ENV", "$GITHUB_OUTPUT" o "$GITHUB_STEP_SUMMARY" in una PR CI condivisa separata.                                                 | Aperta → invariata; copia proposta passa |
| A29 | `release-notes.yaml:131`, col. 62   | SC2086: quoting file comando runner: fragilità reale, basso rischio | Quotare "$GITHUB_ENV", "$GITHUB_OUTPUT" o "$GITHUB_STEP_SUMMARY" in una PR CI condivisa separata.                                                 | Aperta → invariata; copia proposta passa |
| A30 | `release-notes.yaml:134`, col. 69   | SC2086: quoting file comando runner: fragilità reale, basso rischio | Quotare "$GITHUB_ENV", "$GITHUB_OUTPUT" o "$GITHUB_STEP_SUMMARY" in una PR CI condivisa separata.                                                 | Aperta → invariata; copia proposta passa |
| A31 | `release-notes.yaml:181`, col. 66   | SC2086: quoting sed: rischio reale di splitting/globbing            | Passare "$PATTERN" come singolo argomento -e, verificare gli estremi del range in una PR release notes separata.                                  | Aperta → invariata; copia proposta passa |
| A32 | `release-notes.yaml:176`, col. 132  | SC2086: quoting aritmetica bc                                       | Usare aritmetica shell dopo controllo numerico, in una PR release notes separata.                                                                 | Aperta → invariata; copia proposta passa |
| A33 | `release-notes.yaml:271`, col. 59   | SC2086: quoting file comando runner: fragilità reale, basso rischio | Quotare "$GITHUB_ENV", "$GITHUB_OUTPUT" o "$GITHUB_STEP_SUMMARY" in una PR CI condivisa separata.                                                 | Aperta → invariata; copia proposta passa |
| A34 | `release-notes.yaml:274`, col. 60   | SC2086: quoting file comando runner: fragilità reale, basso rischio | Quotare "$GITHUB_ENV", "$GITHUB_OUTPUT" o "$GITHUB_STEP_SUMMARY" in una PR CI condivisa separata.                                                 | Aperta → invariata; copia proposta passa |

Proposta di separazione: quoting CI nei workflow build/release; robustezza dei
path nel deployment; URL Project Management; pulizia variabili e annotazioni
GraphQL nel housekeeping. Per GraphQL non sostituire gli apici singoli con doppi
apici: cambierebbe la query. L'eventuale direttiva SC2016 proposta è sulla sola
assegnazione letterale interessata, nella copia temporanea; nessuna esclusione è
stata aggiunta ai workflow del repository.

### Quattro incompatibilità del lock, distinte dalle 34 diagnostiche

| Diagnostica         | Prima → dopo                                   | Motivazione                                                                     |
| ------------------- | ---------------------------------------------- | ------------------------------------------------------------------------------- |
| `concurrency.queue` | Incompatibilità nota → invariata, circoscritta | Sintassi GitHub valida, compilatore ufficiale; la queue protegge i run pendenti |
| `jobs.*.cache-mode` | Incompatibilità nota → invariata, circoscritta | Cache `read` del job agente, verificata dal contratto                           |
| `job.workflow_ref`  | Incompatibilità nota → invariata, circoscritta | Identità workflow documentata da GitHub                                         |
| `job.workflow_sha`  | Incompatibilità nota → invariata, circoscritta | Identità commit documentata da GitHub                                           |

Rimangono le quattro sole eccezioni diagnostiche esistenti, sull'esatto
`ai-issue-triage.lock.yml`, con regex ancorate. Nessuna nuova esclusione. Le
fixture continuano a rifiutare permessi inventati, chiavi job sconosciute e lo
stesso YAML sotto un nome diverso. Non è stato forzato il compilatore a emettere
un formato meno sicuro per soddisfare un linter più vecchio.

### Controlli aggiuntivi: prima e dopo

| Controllo / diagnostica                      | Prima                                                                                                                               | Correzione o verifica                                                                                                                          | Dopo / eventuale limite                                                                            |
| -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Markdown MD033                               | Già corretto consentendo solo `issue-context`                                                                                       | Ripetuto Markdown lint e controllo del prompt                                                                                                  | Zero errori; prompt byte-identico all'inizio di questa revisione                                   |
| YAML strutturale                             | Non presente una policy YAML dedicata nel repository                                                                                | Profilo positivo `yamllint-actions.yml`: sintassi, duplicati, null, indentazione, ancore, punteggiatura e whitespace; quattro fixture negative | Zero errori o warning nel profilo; nessun ignore per file/messaggi                                 |
| Default generico yamllint, audit esplorativo | Non è la policy CI del progetto                                                                                                     | Classificati 579 line-length, 86 comment-style, quattro document-start e due truthy su quattro file                                            | Vincoli di stile/YAML 1.1 non adottati come contratto GitHub; nessuna riscrittura manuale del lock |
| Linkspector, copertura                       | Tre file e un solo link, perché il glob non entra in `.github`                                                                      | Aggiunte esplicitamente le directory `.github/aw` e `.github/workflows`                                                                        | Sette file, tutti i link controllati senza errori                                                  |
| Linkspector, audience OIDC                   | Il parser Markdown interpretava l'identificatore YAML come hyperlink; root API HTTP 421 e fallback Chrome bloccato dal sandbox host | Separazione con una riga vuota prima del campo: YAML identico, riconosciuto come codice Markdown; nessuna esclusione                           | Controllo completo del triage passa; nessuna modifica a sandbox/AppArmor o all'audience            |
| Header licenze                               | Config già corretta nella fase precedente                                                                                           | Ripetuto il checker reale su snapshot dei file della PR                                                                                        | Zero invalidi e zero fix; untracked estranei esclusi solo dallo snapshot                           |
| Manifest pom.xml assente                     | Config già corretta nella fase precedente                                                                                           | Bundle effettivo `license-checker@v1`, stesso SHA del run storico                                                                              | Exit 0, zero manifest applicativi; check non disabilitato                                          |
| Permessi/OIDC                                | WIF agente e detector già propagati                                                                                                 | Confrontati job/perms/allowlist e controllati dal contratto                                                                                    | Invariati, nessuna credenziale aggiunta o fallback                                                 |
| Versioni e SHA                               | Pin locali presenti                                                                                                                 | Risolti di nuovo i tag ufficiali delle otto action del lock e di codex-action                                                                  | Nove SHA su nove corrispondono; AWF `0.29.23` e Graphify preservati                                |
| Configurazioni deprecate                     | Nessuna segnalazione sul sorgente migrato                                                                                           | Controllo schema, input action, permission profile e provider                                                                                  | Nessun nuovo campo deprecato; root `on` è valido, non booleano                                     |

Il profilo YAML aggiunto non modifica o disattiva check CI esistenti: elenca
esplicitamente controlli strutturali applicabili a GitHub Actions e li affianca
alla validazione tipizzata di actionlint/gh-aw. Il default yamllint a 80 colonne
richiederebbe tra l'altro di riscrivere JSON, metadata e script emessi dal
compilatore: non è una validazione del contratto GitHub. I risultati grezzi
dell'audit rimangono disponibili, senza nasconderli con ignore o modifiche ai
file generati.

Linkspector ha scoperto anche una lacuna preesistente per `README.MD`:
l'estensione maiuscola non è inclusa dalla configurazione originaria. Una prova
più ampia aggiungendola arriva al fallback browser, che l'AppArmor locale non
consente. Non è stata applicata quella modifica estranea al triage, né è stato
disabilitato il sandbox per completarla. I documenti introdotti dalla #336 sono
invece ora inclusi e verificati. Non vengono aggiunte deroghe per domini
GitHub/OpenAI o per link autenticati.

Il solo tool temporaneo Linkspector segnala in installazione la deprecazione
della propria dipendenza transitiva `glob@13.0.7`: è un rilievo upstream della
toolchain, non una dipendenza aggiunta al repository o al runtime del triage.
Non sono stati alterati lock npm o pacchetti aziendali per nasconderlo.

### Analisi dei 18 skip upstream e copertura supplementare

| Skip                                                    | Causa                                                                                         | Decisione / copertura                                                |
| ------------------------------------------------------- | --------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| S1: structured JSON pulito                              | Mock fs non intercetta require CJS                                                            | Lasciato skip upstream; coperto con file temporaneo reale            |
| S2: verdict con reasons                                 | Stesso limite CJS/fs                                                                          | Coperto con fixture reale                                            |
| S3: JSON invalido                                       | Stesso limite CJS/fs                                                                          | Coperto con fixture reale                                            |
| S4: file vuoto                                          | Stesso limite CJS/fs                                                                          | Coperto con fixture reale                                            |
| S5: boolean richiesto mancante                          | Stesso limite CJS/fs                                                                          | Coperto con fixture reale                                            |
| S6: tipo boolean errato                                 | Stesso limite CJS/fs                                                                          | Coperto con fixture reale                                            |
| S7: root JSON array                                     | Stesso limite CJS/fs                                                                          | Coperto con fixture reale                                            |
| S8: errore readFileSync                                 | Stesso limite CJS/fs                                                                          | Coperto da directory al posto del file, errore filesystem reale      |
| S9: reasons assente                                     | Stesso limite CJS/fs                                                                          | Coperto con fixture reale                                            |
| S10: log senza verdict                                  | Mock fs CJS nell'entrypoint main                                                              | Skip invariato; parser puro è testato nelle suite eseguite           |
| S11: più verdict nel log                                | Stesso limite dell'entrypoint                                                                 | Skip invariato, nessuna forzatura del filesystem globale             |
| S12: verdict JSON invalido                              | Stesso limite dell'entrypoint                                                                 | Skip invariato; parsing e nuovo I/O verificati separatamente         |
| S13: conclusione success pulita                         | Stesso limite dell'entrypoint                                                                 | Skip invariato; percorso completo resta da collaudare                |
| S14: conclusione failure per minaccia                   | Stesso limite dell'entrypoint                                                                 | Skip invariato; gate writer coperto dalle 43 fixture                 |
| S15: export sole categorie, warn mode                   | Stesso limite dell'entrypoint                                                                 | Skip invariato, nessuna modifica alla policy detector                |
| S16: export sole categorie, error mode                  | Stesso limite dell'entrypoint                                                                 | Skip invariato, nessuna modifica alla policy detector                |
| S17: errore lettura log                                 | Stesso limite dell'entrypoint                                                                 | Skip invariato; errore lettura structured file coperto separatamente |
| S18: collision ls-remote in push_to_pull_request_branch | Test condizionale valido solo per create_pull_request, non per l'altro handler parametrizzato | Non applicabile a quell'handler; non è mancanza di credenziali       |

Nessuno dei 18 skip è stato rimosso o contato come successo. I nove casi I/O
supplementari importano il modulo ufficiale della v1.4.8 senza modificarlo,
operano in una directory temporanea propria e non richiedono rete o token. Gli
otto test `main()` hanno path globali hardcoded nel runtime: non sono stati
forzati manipolando `/tmp/gh-aw/threat-detection` o disabilitando garanzie.

### Test ripetuti e stato conclusivo

Compile e validate strict passano con il solo W1 upstream. Passano i **18 test
di regressione**, le **43 fixture** di attivazione/output e i **nove casi
filesystem** aggiuntivi. Le 15 suite upstream ripetute totalizzano **1.522
passati, zero falliti e 18 skip**, uguali alla precedente esecuzione. Una
sedicesima suite, aggiunta per verificare la policy WTD e la modalità warning
già presente, passa altri **217 test**, con tre skip upstream di `loadHandlers`:
caricamento di moduli abilitati, configurazione assente e handler mancante. Sono
skip intenzionali del caricamento dinamico dei moduli nel contesto dei test,
lasciati invariati. Totale delle 16 suite: **1.739 passati, zero falliti e 21
skip**; i 18 originari restano analizzati sopra. Riproducibilità dei due lock,
actionlint dei workflow Codex, Markdown lint, YAML strutturale, Linkspector del
triage, licenze e `git diff --check` passano. Le 34 diagnostiche esterne
coincidono ancora con il base e con l'inventario.

File aggiunti in questa revisione: `test-triage-detector.cjs` e
`yamllint-actions.yml` sotto `.github/aw`. File consolidati: sorgente e lock
triage, contratto statico, configurazione Linkspector e tre documenti della
toolchain/report. Gli altri workflow restano intatti. Non sono stati cambiati
prompt, Graphify, GitHub App, safe outputs, detector o permessi.

**Esito:** zero errori e zero warning risolvibili nell'ambito del triage con la
toolchain stabile selezionata. Restano il warning cooldown upstream, le quattro
incompatibilità già circoscritte di actionlint e le 34 diagnostiche fuori scope
con proposte separate. Il controllo browser più ampio di documentazione estranea
richiede un ambiente con sandbox Chrome funzionante; non blocca il controllo del
triage ora passato. L'attivazione operativa resta subordinata ai blocker
amministrativi WIF e al collaudo end-to-end già descritti sotto. Nessuna
configurazione provvisoria è stata pubblicata.

## Consolidamento gh-aw e CI

Aggiornamento locale del 24 dicembre 2026. HEAD resta
`7cdaf36fd9db4f69a3723b23aff6a440137543ae`; base della PR verificata tramite
GitHub: `8a8c9a7a1e434d5aa97edfe811af12f2abd1bd2c`. Nella fase di audit
precedente non erano stati eseguiti commit o push, merge, rerun WIF o modifica
amministrativa in questo consolidamento. Le modifiche preesistenti sono state
conservate e consolidate. `docs/` e `__tests__/__pycache__/`, già non tracciati,
non sono stati modificati.

### Modifiche implementate e file

| File                                         | Modifica e motivazione                                                                                                                                                                   |
| -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.github/workflows/ai-issue-triage.md`       | Codex `0.172.0`, provider OpenAI, `engine.auth` WIF, due ID da `vars`, modello Luna effort `low`, `id-token: write`, timeout inferenza 20 minuti; preflight degli ID prima dei token App |
| `.github/workflows/ai-issue-triage.lock.yml` | Rigenerato esclusivamente dal compilatore ufficiale strict; WIF e modello propagati ad agente e detector                                                                                 |
| `.github/aw/actions-lock.json`               | Pin del setup gh-aw `v1.4.8`, coerente col compilatore                                                                                                                                   |
| `.github/actionlint.yaml`                    | Quattro eccezioni diagnostiche per sintassi GitHub documentata, limitate all'esatto lock; intestazione di licenza conforme                                                               |
| `.github/config/.markdownlint.json`          | Aggiunto soltanto `issue-context` agli elementi HTML consentiti da MD033                                                                                                                 |
| `.github/config/.linkspector.yml`            | Copertura esplicita dei documenti del triage nelle directory nascoste, senza nuove esclusioni                                                                                            |
| `.github/config/.licenserc.yaml`             | Rimossi manifest dimostrativi inesistenti; esclusi soltanto i lock generati dalla riscrittura delle intestazioni                                                                         |
| `.github/aw/check-triage-wif.py`             | Contratto statico ripetibile: pin, autenticazione, permessi, prompt, Graphify, allowlist, output e manifest reali; metadata cercati anche dopo un'intestazione                           |
| `.github/aw/test_triage_wif.py`              | 18 test di regressione offline, incluse mutazioni pericolose, limiti delle eccezioni lint e ID mancanti/composti da spazi                                                                |
| `.github/aw/test-triage-triggers.mjs`        | 43 fixture sul parser ufficiale delle espressioni GitHub; filtri smoke, label nativa e matrice dei safe outputs                                                                          |
| `.github/aw/test-triage-detector.cjs`        | Nove prove filesystem reali per i casi saltati dal mock upstream                                                                                                                         |
| `.github/aw/yamllint-actions.yml`            | Profilo strutturale positivo per YAML GitHub Actions, senza ignore                                                                                                                       |
| `.github/aw/README.md`                       | Toolchain fissata, comandi ripetibili, prerequisiti e divieto di pubblicare l'audience di test                                                                                           |
| `.github/aw/openai-wif-report.md`            | Aggiornati modello, reflow, preflight e stato delle correzioni CI                                                                                                                        |
| `.github/aw/codex-wif-test-report.md`        | Questo report di consolidamento e readiness                                                                                                                                              |

Il workflow indipendente conserva action, input e permessi del run riuscito. La
nuova guardia lo limita allo SHA già verificato per evitare nuove inferenze sui
push successivi. Anche `graphify.yaml` e i workflow aziendali di lint/licenze
restano invariati. Nessun lock è stato corretto a mano.

Il formatter CI avrebbe riscritto diversi a capo del prompt. Il Markdown è stato
quindi allineato a Prettier prima della compilazione: **nessuna parola o
istruzione del prompt è cambiata**, soltanto whitespace e reflow. Il confronto
con HEAD normalizzando gli spazi e quello delle sezioni protette passano.
SHA-256 del testo normalizzato:
`75cb45d2601ae41018a514f2112c961ecab88e4cdd4dbac153c2f13340cff37b`. Il test di
regressione rifiuta modifiche al testo; non dichiara identità byte per byte dopo
il reflow.

### Toolchain, WIF e assenza di fallback

La
[PR #391 di Federico](https://github.com/zaphiro-technologies/github-workflows/pull/391)
è stata riesaminata: prova WIF con SDK OpenAI, richiesta OIDC GitHub e i tre
secret già esistenti, con
[run riuscito 51305876473](https://github.com/zaphiro-technologies/github-workflows/actions/runs/51305876473).
Il test Codex riuscito citato sopra aggiunge la prova del percorso CLI/action;
nessuno dei due sostituisce il collaudo del nuovo lock agentico.

`releases/latest`, ricontrollato, indica ancora
[gh-aw v1.4.8](https://github.com/github/gh-aw/releases/tag/v1.4.8). Le versioni
successive osservate, compresa `v1.5.6`, sono prerelease. Non risulta una
stabile successiva che risolva i limiti riscontrati con i secret. È stata
riprodotta con il compilatore ufficiale la rejection dello schema sulla fixture
con audience `${{ secrets.OPENAI_WIF_AUDIENCE }}`: exit 1, diagnostica
fuorviante `Unknown properties: auth, id, model-provider`. Il problema è il
formato URI del campo audience, non l'assenza del supporto nativo WIF. I
riferimenti ai secret degli ID venivano inoltre filtrati dall'ambiente di
esecuzione nella verifica precedente.

Si mantengono pertanto gli ID come Actions variables. L'audience locale
`URI_DI_TEST_NON_VERIFICATA_OMESSA` rimane **un valore di test non verificato
per Zaphiro, non pubblicabile come configurazione definitiva**. Il successo
dello smoke non ne prova l'uguaglianza col secret aziendale, che non è stato
letto. Non sono stati aggiunti espedienti per aggirare schema o trust policy. Se
l'audience approvata non può essere rappresentata come literal, occorre supporto
del compilatore; non basta che Federico configuri una variabile.

La documentazione ufficiale di
[autenticazione gh-aw](https://github.github.io/gh-aw/reference/auth/) e
[Codex](https://github.github.io/gh-aw/reference/engines/codex/) è coerente con
la configurazione emessa: AWF `0.29.23`, superiore al minimo WIF `0.29.21`, con
immagini fissate a digest; CLI `0.172.0` per agente e detector. È una
compatibilità verificata tramite schema, codice, compilazione e test locali. La
CLI ha anche la prova reale dello smoke; il percorso completo gh-aw/AWF/WIF
resta da provare nel contesto operativo.

Entrambi gli step di inferenza contengono `AWF_AUTH_TYPE=github-oidc`,
`AWF_AUTH_PROVIDER=openai`, audience, due ID da `vars`,
`GH_AW_CODEX_OIDC_AUTH=openai`, provider esplicito OpenAI e lo stesso modello.
Le credenziali GitHub per richiedere il JWT sono escluse dal sandbox. Non ci
sono secret API key né fallback di engine/modello. I nomi di altri provider nel
catalogo generico del compilatore non selezionano quei provider. L'eventuale
placeholder sintetico dell'API proxy AWF non è una API key OpenAI né
un'alternativa all'autenticazione WIF.

Il workflow dichiara `env.COPILOT_GITHUB_TOKEN` come stringa vuota e gli step la
referenziano tramite `${{ env.COPILOT_GITHUB_TOKEN }}`. Il probe OAuth generico
non legge alcun secret Copilot e non esegue quel motore. Questa configurazione
evita il difetto di serializzazione del literal vuoto dentro `engine.env` e
risolve i tre warning obfuscation senza disabilitarne la regola.

### Architettura e casi di fallimento

| Area                         | Risultato della review                                                                                                                                                           |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Prompt                       | Testo originale e comportamento richiesto preservati; solo reflow del formatter                                                                                                  |
| Graphify                     | Versione `0.9.48`, container, mount read-only e quattro tool invariati; controllo del grafo presente                                                                             |
| GitHub App                   | Stessi secret `APP_ID`/`APP_SECRET`, scope e token per checkout/MCP; aggiunto solo il preflight WIF prima del minting                                                            |
| Cross-repository             | Stessi nove repository, toolset `repos`/`issues`, integrità `approved`; nessuna espansione della fiducia                                                                         |
| Trigger                      | `issue labeled ai-triage`, filtro label e dispatch generato preservati; pre-attivazione limita i ruoli ad admin/maintainer/write                                                 |
| Safe outputs                 | Un `add-comment` sulla issue attivante; writer separato, senza OIDC, subordinato al successo della detection                                                                     |
| Threat detection             | Job separato attivo, Codex/OpenAI/WIF propagati, timeout 10 minuti; policy warning preesistente, con job failure bloccante e gestione WTD degli output reviewable                |
| Permessi                     | Globali vuoti; agente contents/issue read e OIDC write; detector contents read e OIDC write; scrittura confinata ai job di gestione/output                                       |
| Prompt injection             | Contesto sanitizzato e delimitato, istruzioni su dati non attendibili, integrity filter, allowlist e detector preservati; non si assume che il solo prompt garantisca isolamento |
| Configurazione assente       | ID vuoto o whitespace: errore nominativo chiaro prima dei token App e dell'inferenza, senza stamparne il valore                                                                  |
| Proxy OIDC non configurabile | L'harness ufficiale rifiuta l'avvio di Codex se non può configurare il proxy OIDC, senza passare a un altro provider                                                             |

I permessi ausiliari emessi dal compilatore sono espliciti: activation e
conclusion hanno anche OIDC e scritture di gestione; conclusion e writer
includono `pull-requests: write` per le funzionalità generiche di gh-aw. Non
sono stati eliminati a mano né attribuiti all'agente. È una proprietà del
runtime generato, da mantenere visibile nella review dei consumer.

Sul writer la condizione originale consente anche il risultato `failure`
dell'agente se il detector riesce: serve alla gestione degli output parziali o
diagnostici del framework. Non è stato aggiunto un requisito diverso da quello
compilato. La matrice verifica esplicitamente tutti gli stati di agente/detector
e la cancellazione del run.

La review ha precisato un punto della descrizione precedente: il lock remoto
HEAD, quello locale prima della revisione e quello attuale hanno tutti
`GH_AW_DETECTION_CONTINUE_ON_ERROR=true`. Il writer richiede successo del
**job** detection; un verdetto `warning` può completare quel job con successo.
In questa modalità gh-aw consente output reviewable come `add_comment`,
annotandoli, converte quelli convertibili e blocca le mutazioni non reviewable.
Conclusione `failure` o conclusione necessaria ma assente vengono bloccate dal
gestore. La matrice delle 43 fixture prova gli stati dei job; una suite upstream
aggiuntiva prova la policy WTD. Non è stato cambiato il detector o
irrigidita/allentata questa policy preesistente.

Costi: modello economico `gpt-6-luna`, effort `low`, già autorizzato nello
smoke. Inferenza agente limitata a 20 minuti, job agente 60 minuti per
setup/cleanup; detector 10 minuti; writer 15. Il retry dell'harness agente ha il
default upstream di tre retry dopo il primo tentativo, backoff 5/10/20 secondi
entro il timeout; il detector ha zero retry. Un errore iniziale classificato di
autenticazione, senza progresso della sessione, è terminale. Nessun retry cambia
provider o meccanismo di autenticazione. Restano possibili retry interni del
trasporto CLI.

I guardrail generati usano `GH_AW_DEFAULT_MAX_AI_CREDITS` (default 1000) e
`GH_AW_DEFAULT_DETECTION_MAX_AI_CREDITS` (default 400), con contatore proxy
`maxRuns: 500`. Questi crediti non equivalgono a un tetto garantito di spesa
OpenAI; la configurazione effettiva delle variabili non è stata letta.
Budget/quote del progetto OpenAI e qualità del triage Luna vanno verificati nel
collaudo operativo, senza introdurre nuovi secret o API key.

### Test ed evidenze del consolidamento

Tutte le fixture sono locali e sintetiche. Non sono una seconda inferenza
OpenAI. Non è stato rilanciato il run WIF già riuscito.

| Controllo                            | Risultato ed evidenza                                                                                                                                                     |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Compilazione ufficiale strict        | Exit 0, lock rigenerato con gh-aw `v1.4.8`                                                                                                                                |
| Validazione strict                   | Exit 0; schema, autorizzazioni e policy strict attivi                                                                                                                     |
| Riproducibilità                      | Seconda compilazione: lock e actions-lock byte-identici                                                                                                                   |
| Contratto statico                    | Passa; pin, propagazione agente/detector, permessi, prompt, allowlist, Graphify, safe outputs e assenza fallback                                                          |
| Nuova suite di regressione           | 18 test passati, nessuno saltato con actionlint/ShellCheck su PATH; include cinque casi runtime del preflight ID                                                          |
| Espressioni GitHub ufficiali         | 43 fixture passate con `@actions/expressions 0.3.62`: otto smoke, tre label/dispatch, 32 writer                                                                           |
| Actionlint sui due workflow Codex    | Passa con ShellCheck `0.11.0`; le quattro sole eccezioni riguardano il lock                                                                                               |
| Actionlint su tutto il repository    | 34 diagnostiche, identiche byte per byte a quelle sul base; nessuna nuova diagnostica                                                                                     |
| Markdown lint                        | Zero errori con markdownlint-cli2 `0.22.0`/markdownlint `0.40.0`, sui file tracciati e quelli di questo lavoro                                                            |
| MD033 negativo                       | Un elemento HTML diverso, non autorizzato, continua a fallire                                                                                                             |
| Prettier sul sorgente agentico       | Passa con `--prose-wrap always`, come la CI; lock ricompilato dopo il reflow                                                                                              |
| Intestazioni licenze                 | license-eye `v0.8.0`: 47 file esaminati nello snapshot, 21 validi, 26 ignorati dalla policy, zero invalidi e zero fix                                                     |
| Checker dipendenze del run CI        | Bundle reale `license-checker@v1`, SHA `7233233992bc74efd9dd8d1a4e394f7c16965467`: base fallisce su pom.xml; config corretta exit 0, zero manifest/dipendenze applicative |
| Safe outputs, threat parser, harness | Nove suite ufficiali gh-aw: 721 passati, 17 skip upstream per limitazioni del mock CJS/fs                                                                                 |
| Confini output e integrità           | Altre sei suite ufficiali: 801 passati, uno skip upstream; commenti, limiti, sanitizzazione e integrità del trasporto                                                     |
| Suite applicative esistenti          | Nessun package/manifest o runner applicativo tracciato; `__tests__/test.md` è una fixture del linter, non un test eseguibile                                              |
| Credenziali e configurazione OIDC    | Controllo statico su entrambi i job e smoke; nessuna estrazione di secret/JWT, nessuna nuova credenziale                                                                  |
| `git diff --check`                   | Passa                                                                                                                                                                     |

I 18 skip delle suite upstream non sono contati come successi e non sono stati
introdotti da questo lavoro. Le suite usano mock di GitHub/trasporto e un
safeoutputs CLI di test: non pubblicano commenti né attestano la reale
esecuzione dei tool GitHub App o Graphify. Le 15 suite originarie totalizzano
**1522 passati e 18 saltati**. La sedicesima suite WTD porta il totale corrente
a **1739 passati e 21 skip**, come dettagliato nell’audit finale.

Hash SHA-256 dopo la seconda compilazione, invariati nei controlli finali:

```text
ai-issue-triage.lock.yml: 1d4baaaa00aafdec8e201c3b8bb2e63594f61ddb95cbc3098df751f38095406a
actions-lock.json: e86252da2deba75ac0661aee6c2e64f075185b4929fe9db5dd353779c0b48e6d
```

Linkspector è ora eseguito con Chrome predisposto soltanto in `/tmp`. La
configurazione include esplicitamente le directory del triage sotto `.github`,
prima non scansionate: sette file, **51 link verificati e zero falliti**. La
verifica non ha richiesto la disabilitazione del sandbox del browser o di
AppArmor. L'audit dettagliato seguente distingue questo risultato dalle prove
esplorative più ampie e dal controllo remoto CI, non rilanciato.

Log locali e sorgenti/tool di verifica sono sotto
`/tmp/github-workflows-consolidation/`; i test ripetibili del repository e i
comandi sono nel [README](README.md). Lo snapshot dei file del progetto esclude
soltanto gli untracked estranei già presenti. Un header check sull'intero
workspace include invece sei file non tracciati in
`docs/benchmark-365/evidence/` senza intestazione: non sono parte della PR e non
sono stati modificati o esclusi dalla configurazione aziendale.

Rimane un warning strict upstream sul cooldown npm: la causa e la verifica
compensativa sono documentate nella tabella prima/dopo dell'audit lint. I
restanti quattro warning sono risolti nel sorgente, senza soppressioni.
`validate` no-emit non sostituisce actionlint sul lock emesso.

### Confronto CI con il branch base e regressioni

MD033: la configurazione del base passa sui suoi tre file Markdown. Il wrapper
`issue-context` è stato introdotto da questa PR, prima del lavoro WIF: si tratta
dunque di un'incompatibilità della PR con il linter base, non di un errore già
presente nel base. Corretto senza cambiare il contenuto del prompt o
disabilitare MD033.

Licenze: i quattro manifest dimostrativi sono già nel base e non esistono nel
checkout. Il run GitHub storico usa header action `v0.9.0` e il nuovo
`zaphiro-technologies/license-checker@v1`, mentre il template locale/base
contiene ancora header `v0.8.0` e controlli condizionali precedenti. Per questo
il solo header check non riproduceva pom.xml: è stato eseguito anche il bundle
effettivo del dependency checker, che riproduce l'errore sul base e conferma la
correzione. Non sono stati modificati i workflow condivisi, disattivati check o
creati manifest fittizi.

Actionlint: i quattro nuovi campi generati non sono riconosciuti dalla stabile
`1.7.12`. Le eccezioni sono circoscritte a queue, cache-mode, workflow_ref e
workflow_sha nel solo file generato; sono verificati anche i valori ammessi.
Fixture con permesso inventato, chiave job inventata e lo stesso YAML sotto un
altro nome falliscono regolarmente. Le 34 diagnostiche residue riguardano nove
workflow estranei, principalmente shell, e coincidono esattamente con il base:
non sono state mascherate né corrette incidentalmente. Non risultano regressioni
nei contratti del triage; l'equivalenza del comportamento reale del nuovo
modello richiede ancora il collaudo end-to-end.

### Blocker amministrativi e istruzioni per Federico

Non è dimostrato che le Actions variables siano assenti: non ne sono stati letti
i valori. Va verificata la disponibilità operativa. Questi sono gli interventi
che l'agente non può sostituire:

| Configurazione richiesta                                                     | Repository/ambito                                                                                                 | Motivazione e verifica amministrativa                                                                                                                                                                              | Test successivo                                                                                                                     |
| ---------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------- |
| Audience esatta del provider WIF esistente, approvata per l'uso come literal | Configurazione centrale #336 e ciascun consumer che esegue il lock                                                | Leggere la configurazione del provider OpenAI nella console amministrativa e confermare la URI esatta, inclusi path/slash; non estrarre il secret GitHub o pubblicarne il valore come prova                        | Aggiornare il literal soltanto dopo approvazione, aggiornare il contratto statico, ricompilare strict e provare agente più detector |
| Due ID esistenti disponibili come Actions variables con i nomi previsti      | `github-workflows` per un eventuale test nativo adatto; `event-handler` e poi i consumer effettivamente abilitati | Un amministratore verifica/abilita la visibilità selettiva di `OPENAI_IDENTITY_PROVIDER_ID` e `OPENAI_SERVICE_ACCOUNT_ID`, coerenti col provider/service account già riusciti; nessuna nuova identità o API key    | Il preflight passa; entrambi i job completano lo scambio WIF. Mancanza di ciascun ID è già coperta solo da fixture locale           |
| Mapping/trust policy per i contesti operativi                                | Provider OpenAI esistente e repository esecutori                                                                  | Verificare issuer GitHub, audience, repository/ID e ref/evento/workflow attesi. Il subject PR dello smoke non copre automaticamente issue/default branch o dispatch; agente e detector richiedono token distinti   | Run su issue di test con label ai-triage da attore autorizzato; scambio e inferenza di entrambi i job, senza dump JWT               |
| Autorizzazione Responses e modello sul medesimo service account/progetto     | Progetto OpenAI usato dai consumer                                                                                | Luna è già provato nello smoke: non serve riabilitarlo se identità e progetto coincidono. Confermare che gli ID pubblicati come vars puntino allo stesso mapping e che le policy non restringano il nuovo contesto | Entrambi i job usano `gpt-6-luna`, effort low, senza errori di modello/autorizzazione                                               |

Le policy non vanno allargate a fork o repository estranei. Nei workflow copiati
l'identità di esecuzione è quella del **consumer**, non quella del repository da
cui proviene il Markdown. Non imporre `job_workflow_ref` come claim obbligatorio
per un workflow copiato: è un claim legato alle chiamate riutilizzabili, da
verificare solo se presenti. Verificare `workflow_ref`, `ref`, evento e subject
rispetto alle policy effettive, considerando eventuali subject personalizzati
dell'organizzazione, senza stampare JWT.

Budget/quote del progetto OpenAI e visibilità/installazione della GitHub App
sono controlli amministrativi da riesaminare **se** il collaudo ne evidenzia la
necessità; non sono fallimenti già osservati. Lo smoke ha già dimostrato accesso
a Luna. Non sono richiesti nuovi secret, API key o rinnovi generici di
credenziali. Se gli ID non possono essere declassificati a variables o
l'audience non può essere un literal approvato, resta un blocker di
toolchain/policy: attendere una release corretta, senza aggirare i filtri.

### Piano per event-handler #349, consultato soltanto in lettura

PR #349 verificata a head `58da09a6eb263524a92e1c55f90e4f3cb182cc20`, repository
ID `833084692`. La PR copia il Markdown e usa ancora Copilot; il campo `source`
punta allo SHA centrale `3faea0cad4f936c164f5897d93042887fac452bf`. Non è un
`workflow_call`: cambiare soltanto `source` non migra il motore.

1. Dopo l'approvazione della centrale, sincronizzare **l'intero sorgente** dal
   suo SHA definitivo, conservando il campo `source` aggiornato allo stesso SHA.
   Rimuovere engine/permesso Copilot tramite questa sostituzione.
2. Portare i due ID da vars e l'audience approvata; abilitare la visibilità
   delle variabili per il consumer e autorizzare il suo contesto WIF. Non
   trasferire lo smoke limitato alla PR #336 al consumer.
3. Rigenerare `.lock.yml` e aggiornare `actions-lock.json` col compilatore
   `v1.4.8`; non copiare il lock centrale con riferimenti di provenienza errati
   e non sovrascrivere altri pin del consumer. Portare le sole compatibilità
   actionlint pertinenti, sostituendo l'eccezione obsoleta `copilot-requests`, e
   l'allowlist Markdown per `issue-context` se necessaria.
4. Verificare i permessi nel lock consumer: globali vuoti, agente/detector OIDC
   write e contenuti read, writer separato; App installata e lettura dei nove
   repository consentiti, senza allargamenti automatici. In un workflow copiato
   non esiste un chiamante `workflow_call` a cui aggiungere OIDC.
5. La dipendenza #344 è **già merged**. Alla head della #349 sono presenti
   `.graphify/graph.json` e `.graphify/manifest.json`; non occorre inventare un
   grafo. Rimane da verificare la freschezza. Il caller Graphify esistente
   scatta su push/main, mentre il riusabile centrale attuale richiede il
   contesto PR e una head dello stesso repository: allineare questi trigger
   nella fase consumer autorizzata, preservando guardia anti-fork, anti-loop e
   controllo della head aggiornata. Non è una modifica WIF e non richiede
   necessariamente Federico.
6. Eseguire strict, compilazione riproducibile, lint e test di attivazione. Dopo
   configurazione e approvazioni, provare una issue rappresentativa: lettura del
   grafo, verifica del sorgente, accesso mirato a un repository consentito,
   detector positivo e **un solo commento** sulla issue corretta. Provare
   separatamente dati ostili, repo fuori allowlist, grafo assente e detection
   fallita: nessun accesso/safe output non autorizzato. Queste prove reali
   restano da eseguire; i casi locali non ne sostituiscono l'evidenza.

In `github-workflows` manca `.graphify/graph.json` e lo scope App preservato
copre i nove consumer, non il repository centrale stesso. Il template non è
quindi una fixture end-to-end adatta eseguito qui tal quale. Non è stato
aggiunto un grafo fittizio, modificata l'allowlist o eseguito un test destinato
a fallire. Il collaudo completo richiede il consumer preparato nella fase
successiva o un contesto autorizzato con questi prerequisiti.

### Commit proposti e readiness

Non sono stati creati commit in questa fase. Proposta di suddivisione:

1. `fix(ci): correct triage Markdown and repository license configuration`: le
   configurazioni sotto `.github/config`; pubblicabile separatamente solo dopo
   autorizzazione, senza audience provvisoria.
2. `feat(triage): migrate to Codex with OpenAI WIF`: sorgente formattato, lock
   ufficiale, actions-lock e compatibilità actionlint, **soltanto dopo**
   conferma audience/ID/policy e nuova compilazione coerente.
3. `test(triage): guard WIF, triggers and safe output contracts`: controlli,
   fixture e documentazione aggiornati alla configurazione approvata.

**Readiness:** implementazione locale e verifiche indipendenti dalla
configurazione amministrativa completate; correzioni CI mirate verificate;
nessuna regressione statica rilevata nei contratti del triage. PR **non ancora
pronta per attivazione operativa o pubblicazione della configurazione WIF
provvisoria**. Restano audience/visibilità ID/trust policy da confermare,
successiva sincronizzazione consumer autorizzata e collaudo reale
gh-aw/AWF/Graphify/App/detector/commento. Lo smoke già verde non viene
presentato come prova di questi passaggi. Restano inoltre le diagnostiche lint
preesistenti e i warning del compilatore descritti sopra.

## Action e CLI verificati

L'action è fissata a:

```yaml
uses: openai/codex-action@72a8252ca7bc8723ad872daa57b92783c378dc11 # v1.16
```

Il tag annotato `v1.16` è stato risolto tramite l'API GitHub e punta a questo
commit. Sono stati esaminati `action.yml`, README, changelog, documentazione di
sicurezza, sorgenti rilevanti e bundle `dist/main.js` alla stessa revisione. Non
viene usato un tag mobile. Anche checkout è fissato al commit verificato
`3d3c42e5aac5ba805825da76410c181273ba90b1`, corrispondente a `v7.0.1`.

Il [changelog dell'action][changelog] documenta il supporto OIDC dalla v1.15; le
release fino alla v1.14 non hanno l'input `github-oidc`.

`codex-version: "0.172.0"` fissa sia `@openai/codex` sia
`@openai/codex-responses-api-proxy`. La release è pubblicata come
[`rust-v0.172.0`][cli-release]. I due pacchetti sono stati installati soltanto
in `/tmp`, con gli script npm disabilitati, per controllare i binari:

- `codex --version` restituisce `codex-cli 0.172.0`;
- `codex-responses-api-proxy --help` include `--github-oidc`, `--oidc-audience`,
  `--identity-provider-id`, `--service-account-id` e
  `--github-oidc-request-url`;
- `codex exec --help` include `--ephemeral`;
- `codex debug models --bundled`, senza aggiornamento via rete, include
  `gpt-6-luna`, `supported_in_api: true` e l'effort `low`.

L'action dichiara che i permission profiles richiedono CLI almeno `0.138.0`: il
pin scelto soddisfa anche questo requisito. I comandi locali di ispezione non
hanno richiesto token né eseguito inferenze.

## Autenticazione e permessi

Gli unici secret nominati nel nuovo workflow sono quelli della PR #391:

| Input dell'action      | Secret esistente              |
| ---------------------- | ----------------------------- |
| `oidc-audience`        | `OPENAI_WIF_AUDIENCE`         |
| `identity-provider-id` | `OPENAI_IDENTITY_PROVIDER_ID` |
| `service-account-id`   | `OPENAI_SERVICE_ACCOUNT_ID`   |

`github-oidc: "true"` attiva il supporto nativo dell'action. Non sono presenti
input API key, endpoint alternativi, script di scambio token personalizzati o
credenziali GitHub App. Checkout e la verifica dei permessi dell'attore usano il
token GitHub effimero standard, non un nuovo secret.

Al livello workflow i permessi sono vuoti. Il solo job `analyze` riceve:

```yaml
permissions:
  contents: read
  id-token: write
```

Non riceve permessi di scrittura su issue, PR o contenuti. Il proxy gestisce
l'autenticazione e l'action riceve direttamente anche il prompt, così da avviare
Codex nell'ambiente filtrato. Non ci sono lanci successivi di `codex exec` che
possano ereditare nuovamente le credenziali OIDC del runner.

Nella revisione verificata il token di richiesta GitHub passa al proxy tramite
stdin. L'action rimuove le credenziali di richiesta OIDC dall'ambiente di Codex
e protegge le informazioni del proxy. Non sono aggiunti dump di env, stampe di
JWT o upload di directory del runner. L'assenza di esposizioni effettive va
comunque verificata anche nel primo run GitHub.

## Isolamento dell'analisi

Si usano insieme `permission-profile: ":read-only"` e
`safety-strategy: drop-sudo`: il profilo limita le operazioni locali, mentre la
strategia riduce i privilegi del processo. Non viene selezionata la strategia
legacy `read-only`, che non si compone con i permission profiles. Non sono
presenti `--full-auto`, bypass del sandbox o override dei permessi.

Il job usa un runner GitHub-hosted `ubuntu-24.04`, eliminabile a fine job. Il
[tool cache documentato per questa immagine][runner] include Node 24. Un
preflight seleziona il suo percorso, verifica `--disable-sigusr1` e
`process.execve()` e fallisce se i requisiti mancano. Non viene aggiunta
`actions/setup-node`, che avrebbe un post-step nel job con identità OIDC.

Checkout legge l'esatto `head.sha` dell'evento, con
`persist-credentials: false`. Il Codex home è una directory temporanea dedicata
al run e al tentativo; `--ephemeral` evita di persistere le sessioni. Codex è
l'ultimo step esplicito. Il profilo read-only contribuisce anche a proteggere i
file che i post-step automatici, incluso checkout, ricaricano.

Il modello è `gpt-6-luna`, con `effort: low`, per una verifica breve ed
economica. Alla data del report le tariffe Standard per contesti fino a 272K
token di input sono $0,10/M token di input e $0,50/M token di output. Il timeout
di dieci minuti interrompe un run bloccato; non è un limite monetario o un
budget esatto di token.

Il prompt è statico nel workflow: chiede meno di 200 parole in italiano sullo
scopo del repository e sui ruoli di AI Triage e Graphify. Limita la lettura a
`README.MD` e alle sezioni di configurazione di due workflow. I prompt
incorporati nei file sono trattati come dati. Non include titolo, body o
commenti della PR, né input liberi. Le istruzioni al modello affiancano i
controlli tecnici; non sostituiscono il sandbox o l'autorizzazione.

L'analisi finale è consultabile nei log dell'action. Non vengono creati
artifact, commenti, review o output destinati a un job con scrittura. Non viene
rivendicata l'equivalenza con i safe outputs di gh-aw. Lo schema JSON impone i
campi `summary`, `triage_role`, `graphify_role`, `consumer_prerequisite` e
`inspected_files`. Il controllo preliminare dei secret distingue quelli mancanti
stampando soltanto i nomi; non sostituisce il successivo step obbligatorio che
avvia realmente Codex e il proxy OpenAI.

## Trigger utilizzabile prima del merge

Il trigger è `pull_request` verso `main`, per `opened`, `reopened`,
`synchronize` e `ready_for_review`. Non dipende dalla presenza del workflow sul
default branch, come farebbe un primo `workflow_dispatch`. Non è presente
`pull_request_target`.

La condizione del job consente soltanto:

- repository `zaphiro-technologies/github-workflows` e PR **336**;
- head nello stesso repository, sul branch
  `331-feature-automated-triage-of-issues`;
- PR non draft, dell'autore revisionato con ID immutabile `128388022`;
- attore diverso da un bot.

In aggiunta, codex-action controlla che l'attore abbia attualmente accesso
`write`, `maintain` o `admin` al repository. Non si configurano bypass con
`allow-users`, `allow-bots` o `allow-bot-users`. L'ID dell'autore limita il test
alla PR revisionata, mentre il controllo dell'action verifica il permesso
corrente dell'attore prima di avviare il proxy.

Il push autorizzato ha generato un evento `synchronize` e il run riuscito. Un
run esistente può essere rieseguito dalla UI Actions da chi ha i permessi
necessari. Il test temporaneo non parte sulle altre PR.

Il [primo run][skipped-run] era stato saltato prima dell'autenticazione: il
vecchio filtro accettava solo `OWNER`, `MEMBER` e `COLLABORATOR`, mentre l'API
GitHub classifica l'autore della #336 come `CONTRIBUTOR`. Il permesso corrente
`write` è stato verificato separatamente tramite GitHub. Il filtro è stato
corretto usando l'ID dell'autore senza allargare la fiducia a tutti i
contributor e senza disabilitare il controllo dei permessi dell'action.

La trust policy OpenAI deve accettare il repository e il contesto PR, oltre
all'audience esatta e agli eventuali vincoli sul nuovo percorso del workflow.
Normalmente il subject PR è
`repo:zaphiro-technologies/github-workflows:pull_request`; claim personalizzati
possono cambiarlo. Il run riuscito prova l'accesso di questo workflow PR e del
service account a Luna, ma non quello dei futuri consumer o del triage gh-aw su
issue/default branch. Le regole del provider non sono state cambiate.

## Controlli locali

| Controllo                                          | Esito                                                                                  |
| -------------------------------------------------- | -------------------------------------------------------------------------------------- |
| actionlint `1.7.12` sul nuovo workflow             | Passa senza esclusioni                                                                 |
| ShellCheck `0.11.0`, anche integrato in actionlint | Passa con shell Bash                                                                   |
| `bash -n` sul preflight estratto                   | Passa                                                                                  |
| YAML e confronto input con l'action fissata        | Passano                                                                                |
| SHA delle action e release CLI                     | Verificati tramite API GitHub                                                          |
| Flag OIDC del binario proxy e catalogo CLI incluso | Verificati localmente                                                                  |
| Guardia finale con `@actions/expressions 0.3.62`   | Passano 8 casi                                                                         |
| Presenza secret                                    | Passano 4 casi locali: tutti presenti e ciascuno assente                               |
| Output schema JSON e input action                  | Validi; risposta runtime conforme                                                      |
| Preflight Node su cache simulata                   | Passano 4 casi                                                                         |
| Integrazione centrale                              | Modificata separatamente; prompt e configurazioni Graphify/App/safe outputs preservati |
| Whitespace dei file aggiunti e `git diff --check`  | Passano                                                                                |

La guardia finale è stata valutata con l'implementazione pubblica delle
espressioni GitHub Actions: accetta la PR dell'autore revisionato anche con
associazione `CONTRIBUTOR` e rifiuta autore diverso, fork, altre PR, altri
branch, draft, bot e un altro repository. I permessi correnti dell'attore sono
poi verificati dall'action, non dedotti dall'associazione. Il preflight è stato
eseguito con Node 24 valido, cache assente, npm assente e runtime incompatibile:
soltanto il primo caso aggiorna `GITHUB_PATH`. È stato verificato anche che i
riferimenti ai secret siano esattamente i tre richiesti e che i file indicati
nel prompt esistano.

I tool e gli script temporanei di verifica sono sotto
`/tmp/github-workflows-codex-action`; lo smoke test non aggiunge dipendenze al
progetto. Il download ShellCheck è stato confrontato con il digest della
release. Il normale controllo locale ripetibile sul workflow è:

```bash
actionlint .github/workflows/test-codex-wif.yaml
git diff --check
```

Non serve ricompilare gh-aw per questo YAML tradizionale. Il risultato positivo
senza eccezioni qui riguarda il nuovo workflow. Il lock gh-aw passa
separatamente con le eccezioni di compatibilità documentate nel report centrale
e nel file `actionlint.yaml`.

## Verifica runtime eseguita

Il run riuscito riguarda il commit `7cdaf36fd9db4f69a3723b23aff6a440137543ae`.
Il job ha completato checkout, selezione Node 24, presenza dei tre secret e lo
step `Analyze repository with Codex and OpenAI WIF`. Nei log sono stati
verificati il modo `github-oidc`, l'avvio del proxy, l'esecuzione di Codex
`0.172.0`, il modello effettivo `gpt-6-luna`, il profilo read-only e la risposta
finale JSON. Non è quindi soltanto un test di presenza dei secret o di avvio del
proxy.

La risposta contiene tutti i campi di analisi non vuoti e cita esattamente i tre
file richiesti: `README.MD`, `.github/workflows/ai-issue-triage.md` e
`.github/workflows/graphify.yaml`. Sono state contate 141 parole nei quattro
campi testuali. Non vengono riprodotti log grezzi, token, JWT o valori dei
secret. La prova di autenticazione è l'inferenza completata sul percorso WIF
verificato, privo di API key e di fallback di autenticazione.

| Categoria richiesta                       | Risultato del run riuscito                                          |
| ----------------------------------------- | ------------------------------------------------------------------- |
| Secret mancanti o non disponibili         | Nessuno: il preflight passa per tutti e tre                         |
| Errori OIDC GitHub                        | Non rilevati; il percorso OIDC arriva all'inferenza                 |
| Errori di mapping OpenAI WIF              | Non rilevati; scambio e autorizzazione consentono la risposta       |
| Errori di autenticazione Codex            | Non rilevati; Codex usa il proxy WIF                                |
| Modello non disponibile o non autorizzato | Escluso per `gpt-6-luna` nel contesto provato: risposta generata    |
| Errori della toolchain del test           | Nessuno: Node, action, CLI e proxy completati                       |
| Inferenza reale OpenAI                    | Riuscita; modello runtime verificato e JSON finale valido           |
| Primo run saltato                         | Errore del filtro GitHub corretto; nessun tentativo WIF in quel run |

Non sono stati letti o esportati i valori dei tre secret per configurare gh-aw.
Il valore effettivo dell'audience resta opaco a questa sessione: il successo
dello smoke test non conferma che il literal di test nel gh-aw locale sia
identico all'audience aziendale.

### Altri controlli della PR

| Controllo GitHub sul commit testato      | Esito                                                     |
| ---------------------------------------- | --------------------------------------------------------- |
| Test Codex WIF                           | Success                                                   |
| Validate PR, Release, Test artifact      | Success                                                   |
| Base Lint: job github-actions            | Success                                                   |
| [Base Lint: job markdown][base-lint-job] | Failure: MD033 su `issue-context` in `ai-issue-triage.md` |
| [License Management][license-job]        | Failure: `Dependency file not found: pom.xml`             |

I due fallimenti sono distinti da WIF/Codex. Il tag Markdown è nel prompt
preesistente, conservato invariato e non incluso nei commit del test. Il
controllo licenze ha richiesto un file di dipendenze assente; non è un errore di
secret, OIDC o modello. Le correzioni locali di configurazione sono descritte
nel consolidamento; non sono ancora state eseguite su GitHub.

## Blocker e richieste a Federico

Per il percorso codex-action provato non restano blocker di autenticazione o
accesso a Luna. Per pubblicare il gh-aw preparato in locale occorre ancora:

1. Confermare l'audience URI esatta già configurata, senza riportarla nei log o
   copiarla automaticamente dal secret. Il literal locale è ancora di test.
2. Rendere disponibili i due ID come `vars.OPENAI_IDENTITY_PROVIDER_ID` e
   `vars.OPENAI_SERVICE_ACCOUNT_ID`, coerenti con il provider e il service
   account usati dallo smoke test. Non servono nuove API key o nuovi secret.
3. Verificare i claim del workflow gh-aw, del suo detector separato, degli
   eventi issue/default branch e dei repository consumatori. È provato il
   contesto PR #336, non ogni contesto futuro.
4. Le correzioni MD033, manifest licenze e intestazioni dei lock sono
   implementate e verificate localmente. Restano da pubblicare con
   autorizzazione e da osservare nella CI remota; non richiedono Federico.

Dopo la conferma: aggiornare audience e variabili gh-aw, rigenerare il lock,
ripetere strict/actionlint e provare grafo, GitHub App, allowlist, detector e un
solo commento safe output. Solo dopo pubblicare lo SHA centrale approvato e
sincronizzare event-handler #349, aggiornandone `source` e rigenerando il lock
locale. event-handler non è stato modificato da questa sessione.

## Possibile riuso successivo nell'AI Triage

Questo smoke test verifica il percorso action/CLI/WIF. Una migrazione del triage
richiede di preservare controlli che codex-action non implementa da sola.
Nessuno dei seguenti ampliamenti è attivo nel test.

### Prompt e contesto issue

Riutilizzare il corpo Markdown centrale da uno SHA approvato, separandolo dal
frontmatter gh-aw. Serve un renderer controllato per i riferimenti
`${{ github.event.issue.number }}` e `${{ steps.sanitized.outputs.text }}`:
passare il file direttamente come `prompt-file` non esegue il templating gh-aw.
Recuperare e sanificare il contesto issue, trattarlo come input non attendibile
e conservarne i confini. Non interpolarlo in script shell.

Conservare il metodo investigativo, le categorie VERIFIED/POTENTIAL/OPEN
QUESTION, la verifica delle fonti e il formato `AI Technical Analysis`. Il
prompt attuale richiede il tool safe-output `add-comment`: prima di usarlo fuori
da gh-aw occorre fornire un adapter che preservi quel contratto, oppure
approvare esplicitamente la modifica al contratto. Il solo testo finale
dell'action non equivale a una richiesta safe-output validata.

### Graphify e letture cross-repository

Conservare grafo dello stesso commit analizzato, verifica dei file sorgenti,
versione Graphify e accesso read-only al grafo. Esporre soltanto `query_graph`,
`get_node`, `get_neighbors` e `shortest_path`, continuando a omettere
`project_path` come richiesto dal prompt centrale.

La configurazione `mcp-servers` gh-aw non è direttamente un config Codex. Va
progettata un'integrazione MCP separata: installazione e preparazione
attendibile prima dell'agente, versioni fissate e processo senza credenziali.
`drop-sudo` rimuove anche l'accesso a Docker: non si può presumere di avviare il
container Graphify corrente dal modello dopo la riduzione dei privilegi. I
server MCP non vanno considerati automaticamente protetti dal profilo dei
comandi locali di Codex. Richiedono isolamento, accesso al filesystem e
controlli sui tool propri, verificati separatamente.

Il test usa soltanto i tre secret OpenAI; non usa la GitHub App e non fornisce
accesso ai nove repository privati. Un eventuale broker GitHub dovrà mantenere
allowlist, toolset read-only e `min-integrity: approved`, con token App
confinato fuori dal processo del modello. Queste garanzie gh-aw non sono
ottenute semplicemente impostando `contents: read` su codex-action.

### Output e separazione della scrittura

Conservare `target: triggering`, massimo un commento, autorizzazione e controlli
di sicurezza prima della pubblicazione, inclusa la threat detection del flusso
gh-aw corrente. Un futuro job di inferenza dovrebbe produrre un risultato
strutturato, da validare fuori dal modello.

Un eventuale job di pubblicazione separato, con il solo permesso issue
necessario e senza WIF, dovrà prendere repository e issue dall'evento
attendibile, validare schema, dimensione e tipo di operazione, gestire
missing-data/noop e impedire commenti duplicati o destinazioni scelte dal
modello. Non eseguire mai l'output generato come codice o shell. Finché questa
equivalenza non è verificata, il workflow agentico resta il percorso triage
centralizzato e l'action rimane un test isolato. Il percorso codex-action è ora
verificato su GitHub; il percorso gh-aw richiede la prova completa separata.

## Riferimenti

- [Action e input alla revisione fissata][action].
- [Sicurezza della stessa revisione][security].
- [Supporto OIDC nella documentazione dell'action][oidc-action].
- [Federazione OpenAI con GitHub Actions][wif].
- [Permission profiles Codex][permissions].
- [Modello GPT-6 Luna][model] e [prezzi API][pricing].
- [Riferimento claim OIDC GitHub][claims].

[pr]: https://github.com/zaphiro-technologies/github-workflows/pull/336
[action]:
  https://github.com/openai/codex-action/blob/72a8252ca7bc8723ad872daa57b92783c378dc11/action.yml
[security]:
  https://github.com/openai/codex-action/blob/72a8252ca7bc8723ad872daa57b92783c378dc11/docs/security.md
[oidc-action]:
  https://github.com/openai/codex-action/blob/72a8252ca7bc8723ad872daa57b92783c378dc11/README.md#github-actions-oidc
[changelog]:
  https://github.com/openai/codex-action/blob/72a8252ca7bc8723ad872daa57b92783c378dc11/CHANGELOG.md
[cli-release]: https://github.com/openai/codex/releases/tag/rust-v0.172.0
[runner]:
  https://github.com/actions/runner-images/blob/main/images/ubuntu/Ubuntu2404-Readme.md
[wif]:
  https://developers.openai.com/api/docs/guides/workload-identity-federation/github-actions
[permissions]: https://developers.openai.com/codex/permissions
[model]: https://developers.openai.com/api/docs/models/gpt-6-luna
[pricing]: https://developers.openai.com/api/docs/pricing
[claims]: https://docs.github.com/en/actions/reference/security/oidc
[tested-commit]:
  https://github.com/zaphiro-technologies/github-workflows/commit/7cdaf36fd9db4f69a3723b23aff6a440137543ae
[successful-run]:
  https://github.com/zaphiro-technologies/github-workflows/actions/runs/51598326669
[successful-job]:
  https://github.com/zaphiro-technologies/github-workflows/actions/runs/51598326669/job/159480546519
[skipped-run]:
  https://github.com/zaphiro-technologies/github-workflows/actions/runs/51597750757
[base-lint-job]:
  https://github.com/zaphiro-technologies/github-workflows/actions/runs/51598326550/job/159480674710
[license-job]:
  https://github.com/zaphiro-technologies/github-workflows/actions/runs/51598326538/job/159480546576
