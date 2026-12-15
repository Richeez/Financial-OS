"use client";

import { createEncryptedBackup, restoreBackup } from "@/lib/finance/backup";
import { useRef, useState } from "react";
import ConfirmationModal from "../modals/ConfirmationModal";
import { PasswordInput } from "../ui/PasswordInput";

export function BackupRestore() {
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ---------------------------------------------------------------------------
  // State
  // ---------------------------------------------------------------------------

  const [backupPassword, setBackupPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [restorePassword, setRestorePassword] = useState("");

  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [isBackingUp, setIsBackingUp] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);

  const [open, setOpen] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const isBusy = isBackingUp || isRestoring;

  // ---------------------------------------------------------------------------
  // Feedback helpers
  // ---------------------------------------------------------------------------

  function clearFeedback() {
    setMessage("");
    setError("");
  }

  function showError(err: unknown, fallback: string) {
    setError(err instanceof Error ? err.message : fallback);
    setMessage("");
  }

  // ---------------------------------------------------------------------------
  // Create backup
  // ---------------------------------------------------------------------------

  async function handleBackup() {
    clearFeedback();

    if (backupPassword.length < 12) {
      setError("Use a backup password of at least 12 characters.");
      return;
    }

    if (backupPassword !== confirmPassword) {
      setError("Your backup passwords do not match.");
      return;
    }

    try {
      setIsBackingUp(true);

      const backup = await createEncryptedBackup(backupPassword, setMessage);

      const blob = new Blob([JSON.stringify(backup, null, 2)], {
        type: "application/json",
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = `financial-os-encrypted-backup-${new Date()
        .toISOString()
        .slice(0, 10)}.json`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => URL.revokeObjectURL(url), 1000);

      setMessage("Your encrypted backup has been downloaded.");

      setBackupPassword("");
      setConfirmPassword("");
    } catch (err) {
      showError(err, "Could not create backup.");
    } finally {
      setIsBackingUp(false);
    }
  }

  // ---------------------------------------------------------------------------
  // Select backup file
  // ---------------------------------------------------------------------------

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    // Reset immediately so the same file can be selected again.
    event.target.value = "";

    if (!file) return;

    clearFeedback();

    if (!file.name.toLowerCase().endsWith(".json")) {
      setSelectedFile(null);
      setError("Please select a valid JSON backup file.");
      return;
    }

    setSelectedFile(file);
    setOpen(true);
  }

  // ---------------------------------------------------------------------------
  // Restore backup
  // ---------------------------------------------------------------------------

  async function handleRestore() {
    if (!selectedFile || isBusy) return;

    clearFeedback();

    try {
      setOpen(false);
      setIsRestoring(true);
      setMessage("Reading your backup file...");

      const content = await selectedFile.text();

      let backup: unknown;

      try {
        backup = JSON.parse(content);
      } catch {
        throw new Error("The selected backup file contains invalid JSON.");
      }

      // Give React/browser an opportunity to paint the progress message.
      await new Promise<void>((resolve) => {
        requestAnimationFrame(() => resolve());
      });

      await restoreBackup(backup, restorePassword || undefined, setMessage);

      setMessage("Your financial data has been restored successfully.");

      setRestorePassword("");
    } catch (err) {
      showError(err, "Could not restore the backup.");
    } finally {
      setIsRestoring(false);
      setSelectedFile(null);
    }
  }

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <section className="rounded-2xl border bg-card p-5">
      <div>
        <h2 className="font-semibold">Backup & Restore</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Protect your financial records and move them between devices.
        </p>
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        {/* Create backup */}
        <div className="rounded-xl border p-4">
          <h3 className="font-medium">Create encrypted backup</h3>

          <p className="mt-2 text-sm text-muted-foreground">
            Your financial data will be encrypted before the JSON file is
            downloaded.
          </p>

          <div className="mt-4 space-y-3">
            <PasswordInput
              value={backupPassword}
              onChange={setBackupPassword}
              placeholder="Backup password"
              autoComplete="new-password"
              disabled={isBusy}
            />

            <PasswordInput
              value={confirmPassword}
              onChange={setConfirmPassword}
              placeholder="Confirm backup password"
              autoComplete="new-password"
              disabled={isBusy}
            />

            <button
              type="button"
              onClick={handleBackup}
              disabled={isBusy}
              className="w-full cursor-pointer rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isBackingUp ? "Encrypting backup..." : "Download backup"}
            </button>
          </div>

          <p className="mt-3 text-xs text-muted-foreground">
            Use at least 12 characters. Keep this password safe; it cannot be
            recovered if you lose it.
          </p>
        </div>

        {/* Restore backup */}
        <div className="rounded-xl border p-4">
          <h3 className="font-medium">Restore backup</h3>

          <p className="mt-2 text-sm text-muted-foreground">
            Select a previous backup file. Encrypted backups require their
            original password.
          </p>

          <div className="mt-4 space-y-3">
            <PasswordInput
              value={restorePassword}
              onChange={setRestorePassword}
              placeholder="Backup password (if encrypted)"
              autoComplete="current-password"
              disabled={isBusy}
            />

            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFileChange}
              disabled={isBusy}
              className="hidden"
              aria-label="Select financial backup file"
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isBusy}
              className="w-full rounded-lg border border-input px-4 py-2.5 text-sm font-semibold transition hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
            >
              {isRestoring ? "Restoring backup..." : "Choose backup file"}
            </button>

            {selectedFile && open && (
              <p className="text-xs text-muted-foreground">
                Selected: {selectedFile.name}
              </p>
            )}
          </div>

          <p className="mt-3 text-xs text-muted-foreground">
            Restoring replaces all existing financial records on this device.
          </p>
        </div>
      </div>

      {/* Feedback */}
      {message && (
        <p
          role="status"
          aria-live="polite"
          className="mt-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700"
        >
          {message}
        </p>
      )}

      {error && (
        <p
          role="alert"
          className="mt-4 rounded-lg bg-destructive/10 p-3 text-sm text-destructive"
        >
          {error}
        </p>
      )}

      <p className="mt-4 text-xs text-muted-foreground">
        Financial OS does not store your backup password. Keep both the
        downloaded file and its password somewhere secure.
      </p>

      {/* Restore confirmation */}
      <ConfirmationModal
        open={open}
        setOpen={setOpen}
        title="Restore Backup?"
        modalDetails="Restoring this backup will replace all existing transactions, budgets, goals and settings on this device."
        confirmLabel="Continue"
        onConfirm={() => void handleRestore()}
      />
    </section>
  );
}

// "use client";

// import { createBackup, restoreBackup } from "@/lib/finance/backup";
// import { useRef, useState } from "react";

// export function BackupRestore() {
//   const fileInputRef = useRef<HTMLInputElement>(null);

//   const [isBackingUp, setIsBackingUp] = useState(false);
//   const [isRestoring, setIsRestoring] = useState(false);
//   const [message, setMessage] = useState("");
//   const [error, setError] = useState("");

//   async function handleBackup() {
//     try {
//       setIsBackingUp(true);
//       setError("");
//       setMessage("");

//       const backup = await createBackup();

//       const blob = new Blob([JSON.stringify(backup, null, 2)], {
//         type: "application/json",
//       });

//       const url = URL.createObjectURL(blob);
//       const link = document.createElement("a");

//       link.href = url;
//       link.download = `financial-os-backup-${new Date()
//         .toISOString()
//         .slice(0, 10)}.json`;

//       document.body.appendChild(link);
//       link.click();
//       link.remove();

//       URL.revokeObjectURL(url);

//       setMessage("Your financial data has been backed up successfully.");
//     } catch (err) {
//       setError(err instanceof Error ? err.message : "Could not create backup.");
//     } finally {
//       setIsBackingUp(false);
//     }
//   }

//   async function handleRestore(event: React.ChangeEvent<HTMLInputElement>) {
//     const file = event.target.files?.[0];

//     if (!file) return;

//     try {
//       setError("");
//       setMessage("");

//       if (!file.name.toLowerCase().endsWith(".json")) {
//         throw new Error("Please select a valid JSON backup file.");
//       }

//       const confirmed = window.confirm(
//         "Restoring this backup will replace all existing transactions, budgets, goals and settings on this device. Continue?",
//       );

//       if (!confirmed) return;

//       setIsRestoring(true);

//       const content = await file.text();
//       const backup: unknown = JSON.parse(content);

//       await restoreBackup(backup);

//       setMessage(
//         "Backup restored successfully. Your financial data has been updated.",
//       );
//     } catch (err) {
//       setError(
//         err instanceof Error ? err.message : "Could not restore the backup.",
//       );
//     } finally {
//       setIsRestoring(false);

//       if (fileInputRef.current) {
//         fileInputRef.current.value = "";
//       }
//     }
//   }

//   return (
//     <section className="rounded-2xl border bg-card p-5">
//       <div>
//         <h2 className="font-semibold">Backup & Restore</h2>
//         <p className="mt-1 text-sm text-muted-foreground">
//           Export your financial records or restore them from a previous backup.
//         </p>
//       </div>

//       <div className="mt-6 grid gap-4 sm:grid-cols-2">
//         <div className="rounded-xl border p-4">
//           <h3 className="font-medium">Create a backup</h3>

//           <p className="mt-2 text-sm text-muted-foreground">
//             Download your transactions, budgets, goals and settings as a JSON
//             file.
//           </p>

//           <button
//             type="button"
//             onClick={handleBackup}
//             disabled={isBackingUp || isRestoring}
//             className="mt-4 w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
//           >
//             {isBackingUp ? "Creating backup..." : "Download backup"}
//           </button>
//         </div>

//         <div className="rounded-xl border p-4">
//           <h3 className="font-medium">Restore a backup</h3>

//           <p className="mt-2 text-sm text-muted-foreground">
//             Restore your financial records from a previously downloaded
//             Financial OS backup.
//           </p>

//           <input
//             ref={fileInputRef}
//             type="file"
//             accept=".json,application/json"
//             onChange={handleRestore}
//             disabled={isBackingUp || isRestoring}
//             className="hidden"
//             aria-label="Select financial backup file"
//           />

//           <button
//             type="button"
//             onClick={() => fileInputRef.current?.click()}
//             disabled={isBackingUp || isRestoring}
//             className="mt-4 w-full rounded-lg border border-input px-4 py-2.5 text-sm font-semibold transition hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
//           >
//             {isRestoring ? "Restoring backup..." : "Choose backup file"}
//           </button>
//         </div>
//       </div>

//       {message && (
//         <p
//           role="status"
//           className="mt-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700"
//         >
//           {message}
//         </p>
//       )}

//       {error && (
//         <p
//           role="alert"
//           className="mt-4 rounded-lg bg-destructive/10 p-3 text-sm text-destructive"
//         >
//           {error}
//         </p>
//       )}

//       <p className="mt-4 text-xs text-muted-foreground">
//         Keep backup files somewhere safe. Anyone with access to an unencrypted
//         backup file can read its contents.
//       </p>
//     </section>
//   );
// }
