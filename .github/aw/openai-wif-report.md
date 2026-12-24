# Stato della migrazione Codex e OpenAI WIF

La migrazione gh-aw della PR #336 è validata localmente e resta fuori dai commit
pubblicabili fino alla conferma amministrativa della configurazione WIF. Questa
pagina non contiene configurazioni eseguibili o audience provvisorie.

Il test indipendente è già riuscito nel
[run 51598326669](https://github.com/zaphiro-technologies/github-workflows/actions/runs/51598326669),
al commit `7cdaf36fd9db4f69a3723b23aff6a440137543ae`, con Codex CLI `0.172.0`,
modello `gpt-6-luna`, effort `low`, profilo read-only e drop-sudo. La risposta
JSON contiene 141 parole e i tre file richiesti: autenticazione e inferenza
reali, senza API key. Il test è ora limitato a quello SHA per evitare nuove
inferenze sui push di sola manutenzione.

## Configurazione ancora da confermare

Federico o un amministratore deve:

1. Confermare dalla console OpenAI l'audience esatta del provider esistente e
   autorizzarne la rappresentazione supportata dal compilatore. Non estrarre il
   valore dal secret GitHub o pubblicare una URI non confermata.
2. Verificare che gli ID esistenti siano disponibili come Actions variables
   `OPENAI_IDENTITY_PROVIDER_ID` e `OPENAI_SERVICE_ACCOUNT_ID` nei repository
   che eseguiranno il workflow. Non servono nuove API key o nuovi secret.
3. Verificare i claim per issue/default branch e per entrambi i job, agente e
   detector; il contesto PR del test non prova i contesti operativi futuri.

I tre secret dello smoke test restano invariati: `OPENAI_WIF_AUDIENCE`,
`OPENAI_IDENTITY_PROVIDER_ID` e `OPENAI_SERVICE_ACCOUNT_ID`. Nessun valore è
stato letto o riportato. La prova della PR #391 di Federico e quella di Codex
non confermano automaticamente il valore di test presente nel workspace.

## Validazione locale conservata

La combinazione locale è gh-aw `v1.4.8`, AWF `0.29.23` e Codex `0.172.0`. Agente
e detector hanno configurazione WIF propagata e pin verificati. Compilazione e
validate strict passano con un solo warning upstream sul cooldown npm; il
cooldown di tre giorni resta attivo. Non sono stati applicati workaround al
compilatore o alle trust policy.

Il sorgente, il lock e l'actions-lock locali vengono conservati insieme. I
commit pubblicati mantengono invariata la coppia sorgente/lock preesistente: non
attivano la migrazione né introducono un fallback Copilot. La versione agentica
legacy del branch non è una soluzione operativa per l'organizzazione.

La policy warning del detector è preesistente e rimane invariata: un verdetto
warning può consentire commenti reviewable annotati secondo le regole WTD. Non
viene dichiarato il blocco assoluto di ogni commento su qualsiasi warning.

Dopo la conferma amministrativa: aggiornare e rigenerare ufficialmente la coppia
sorgente/lock locale, ripetere i controlli, pubblicare su autorizzazione e
collaudare il consumer preparato. event-handler #349 non è modificato;
richiederà sincronizzazione dal futuro SHA centrale, variabili, claim, lock e
allineamento del caller Graphify al contesto PR atteso. In questa fase manca la
prova reale completa gh-aw/AWF/Graphify/App/detector/commento.

Dettagli e risultati sono nel [report principale](codex-wif-test-report.md).
