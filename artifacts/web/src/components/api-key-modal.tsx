import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useApiKey } from "@/context/api-key-context";
import { Key, ExternalLink, AlertCircle } from "lucide-react";

interface ApiKeyModalProps {
  open: boolean;
  onClose: () => void;
}

export function ApiKeyModal({ open, onClose }: ApiKeyModalProps) {
  const { saveKey } = useApiKey();
  const [input, setInput] = useState("");
  const [error, setError] = useState("");

  const handleSave = () => {
    const trimmed = input.trim();
    if (!trimmed) {
      setError("Please enter your API key.");
      return;
    }
    if (!trimmed.startsWith("AIza")) {
      setError("This doesn't look like a valid Google Maps API key (should start with 'AIza').");
      return;
    }
    saveKey(trimmed);
    setInput("");
    setError("");
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) onClose(); }}>
      <DialogContent className="max-w-md" data-testid="modal-api-key">
        <DialogHeader>
          <div className="flex items-center gap-2 mb-1">
            <Key className="h-5 w-5 text-primary" />
            <DialogTitle>Google Maps API Key</DialogTitle>
          </div>
          <DialogDescription>
            This app uses the Google Places API to look up business data. Enter your API key to get started. It is stored only in your browser — never sent anywhere except Google.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4 pt-2">
          <div>
            <Input
              type="password"
              placeholder="AIza..."
              value={input}
              onChange={(e) => { setInput(e.target.value); setError(""); }}
              onKeyDown={(e) => { if (e.key === "Enter") handleSave(); }}
              className="font-mono text-sm h-11"
              data-testid="input-api-key"
              autoFocus
            />
            {error && (
              <p className="mt-2 text-xs text-destructive flex items-center gap-1.5">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" /> {error}
              </p>
            )}
          </div>

          <div className="rounded-md bg-muted/30 border border-border px-3 py-2 text-xs text-muted-foreground space-y-1">
            <p className="font-medium text-foreground/70">How to get a key:</p>
            <ol className="list-decimal list-inside space-y-0.5">
              <li>Go to the Google Cloud Console</li>
              <li>Enable the <strong>Places API</strong></li>
              <li>Create an API key under Credentials</li>
            </ol>
            <a
              href="https://developers.google.com/maps/documentation/places/web-service/get-api-key"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-primary hover:underline mt-1"
            >
              <ExternalLink className="h-3 w-3" />
              Google Places API docs
            </a>
          </div>

          <div className="flex gap-2 justify-end">
            <Button variant="ghost" onClick={onClose} data-testid="button-api-key-cancel">Cancel</Button>
            <Button onClick={handleSave} data-testid="button-api-key-save">Save Key</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
