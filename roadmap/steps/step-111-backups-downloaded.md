# Step 111 · Backups downloaded at once, not kept on the server (S): done

Step 111 of the [roadmap](../../ROADMAP.md#order), after step 110, on `main`; with CMarket.Api's
phase 86 (ADR-113). The user asks (19 December), after step 109 was deployed:

> A backup is not kept on the server: it is prepared and a backup file downloads at once, to be
> kept locally; once downloaded, it deletes itself so as not to take up space.

Decision 126 records the choices.

## Built

- **A backup downloads by itself** (`features/manage-backups`): when the backup the panel follows
  ends, its archive downloads to this computer under its name, and once the browser holds it
  whole, `POST /admin/backups/{id}/downloaded` deletes the server's copy. The panel keeps reading
  the backup's progress in a tab in the background, so that a long backup downloads even then.
  The backup made before a restore downloads the same way when the restore ends.
- **What the server keeps** (CMarket.Api's `BackupActions`): an archive waits on the server only
  for its download. It leaves the server once downloaded, a day after it was made when nobody
  downloads it (an Admin who closed the page), an uploaded one once its restore is done or a day
  after, and the backup made before a restore that changed nothing at once. The record stays
  (`ops.Backups.RemovedAt` and `Removal`, migration `BackupFilesRemoved`): the list says why the
  file is gone, and the estimates keep learning from the backups made. "Delete" deletes the file
  and keeps the record too. A download that failed (the confirmation lost) leaves the file on the
  server until its day is over, with "Download" in the list.
- **A restore takes a file from this computer**: "Restore data" opens on "Choose a backup file on
  this computer", which sends the file in 4 MB parts as before, the server reading its parts; a
  backup still on the server (one whose download failed, or uploaded within the day) can be
  chosen too. "Upload a backup" leaves the panel: it is the restore's first step now.
- **The list**: each backup says where it stands, "Ready" with "On the server until …, then
  deleted" (an uploaded one "Kept for its restore until …"), or why its file is gone: downloaded,
  not downloaded within a day, restored, the restore changed nothing, deleted. "Download" for a
  file still on the server made here, "Restore" for any file still on the server, "Delete" for a
  file still there.
- **A fix of step 109**: a restore whose backup first ran too fast for the panel to see it named
  by its own backup's id was taken for a backup; the panel now finds the restore by either id.

## Checked

- CMarket.Api: Application tests (a backup downloaded leaves the server, its record kept, and is
  refused afterwards as a download and a restore; an uploaded file stays after "downloaded" and
  leaves once restored; the backup made before a refused restore deleted; a file deleted a day
  after it was made, or by the Admin, the records kept), the HTTP tests of the routes; every
  suite, 2,410 tests.
- Vitest: the download saves the file before the server deletes it, and never confirms a
  download that failed; where a backup stands (downloadable, restorable); the whole suite, 773.
- Playwright (`e2e/backups.spec.ts`, on a fresh database): the settings backed up, the file
  downloaded by itself with the confirmation blocked, so that it waits on the server, is deleted
  there, then chosen on this computer to restore it, the backup made before downloading by
  itself; the rows say "Deleted from the server", "Downloaded, deleted from the server" and
  "Restored, deleted from the server"; axe in English and French; three runs in a row, and the 29
  other flows that open ADMCFG.
