# LoopNotch field study 01

[Read in English](https://loopnotch.github.io/research/agent-checks/) · [Русский](https://loopnotch.github.io/research/agent-checks/ru/) · [Offline article and scripts](https://loopnotch.github.io/research/agent-checks/loopnotch-study-01.zip)

In the offline ZIP, open study-en.html or study-ru.html in a browser. Both work offline. The matching Markdown files are included. No session records, identifiers, per-session rows or application binaries are included.

## Reproduce the controls

The shell control uses a dummy function named npm. It never invokes a package manager. In Bash run `bash shell-control.sh`. Expected pairs of call count and exit code are (0,1), (1,1), (1,0) and (1,1).

For the classifier controls, use Node.js and the engine from the [official LoopNotch 0.5.0 bundle](https://github.com/LoopNotch/loopnotch/releases/tag/v0.5.0). Extract dist/loopnotch-engine.cjs next to the study files, keeping the dist directory. Review the scripts and use a trusted engine. Run `node controls.cjs`. Its 13 standalone cases, 39 compound cases and three negative controls use invented strings only.

## Optional replication on your own machine

No private corpus is supplied. Independent users can test the counting rules on a separate local collection. Copy only deliberately selected JSON or JSONL exports into an otherwise empty directory, one top-level session per file. Select full transcripts rather than duplicate abbreviated copies. Do not mix multiple sessions in one file. Use a single format per batch if the same identifier can occur across sources. The helper does not filter by date or parent relationship. It skips files over 32 MiB and retains the largest eligible copy per parsed ID.

Run `node aggregate.cjs ./selected` next to the same dist directory. The script reads only the top level, uses the local engine and emits aggregate counts. No commands from a session are executed. Do not upload logs or post your output. Small counts can reveal information. No action is required to read the articles.

A repeated group shares the parsed command and working directory within one session, falling back to session scope. Runs beyond the first equal runs minus groups. The branch comparison uses the engine's LN-R01 finding for groups ending in success after an error. The freshness comparison uses LN-R02 for recognised checks ending in success. Chain detection is a separate exploratory string heuristic. The helper is an implementation of the counting rules, not an independent parser or a ground truth labeler.

## По-русски

В архиве откройте study-ru.html. Для чтения интернет и установка программ не нужны. Вымышленные примеры можно повторить через `bash shell-control.sh` и `node controls.cjs`. Второй опыт требует движок из официального архива версии 0.5.0 в подпапке dist. Для необязательного локального подсчёта на собственных заранее отобранных файлах предусмотрен aggregate.cjs. Не отправляйте журналы и числовые отчёты третьим лицам.
