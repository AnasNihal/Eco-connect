"use client";

import { useState } from "react";
import { toast } from "sonner";
import { FileUpload } from "@/components/file-upload";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useModal } from "@/hooks/use-modal-store";

export function MessageFileModal() {
  const { isOpen, type, data, onClose } = useModal();
  const [fileUrl, setFileUrl] = useState("");
  const [content, setContent] = useState("");
  const query = data.query;
  return (
    <Dialog open={isOpen && type === "messageFile"} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add attachment</DialogTitle>
          <DialogDescription>Upload a file and send it to the channel.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <FileUpload endpoint="messageFile" value={fileUrl} onChange={setFileUrl} />
          <Input placeholder="Message" value={content} onChange={(event) => setContent(event.target.value)} />
        </div>
        <DialogFooter>
          <Button
            disabled={!fileUrl}
            onClick={async () => {
              const res = await fetch("/api/messages", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ content: content || "Attachment", fileUrl, channelId: query?.channelId, memberId: query?.memberId }),
              });
              if (!res.ok) {
                toast.error("Could not send file");
                return;
              }
              setFileUrl("");
              setContent("");
              onClose();
            }}
          >
            Send
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
