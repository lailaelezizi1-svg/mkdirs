"use client";

import { claimItem } from "@/actions/claim-item";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { type ClaimFormData, ClaimSchema } from "@/lib/schemas";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

interface ClaimFormProps {
  itemId: string;
  defaultEmail?: string | null;
  defaultName?: string | null;
}

export function ClaimForm({
  itemId,
  defaultEmail,
  defaultName,
}: ClaimFormProps) {
  const [isPending, startTransition] = useTransition();
  const [sent, setSent] = useState(false);

  const form = useForm<ClaimFormData>({
    resolver: zodResolver(ClaimSchema),
    defaultValues: {
      itemId,
      contactName: defaultName ?? "",
      role: "",
      phone: "",
      email: defaultEmail ?? "",
      message: "",
    },
  });

  function onSubmit(data: ClaimFormData) {
    startTransition(async () => {
      const result = await claimItem(data);
      if (result.status === "success") {
        toast.success(result.message);
        setSent(true);
      } else {
        toast.error(result.message ?? "Qualcosa è andato storto");
      }
    });
  }

  if (sent) {
    return (
      <div className="rounded-lg border bg-muted/50 p-6 text-sm leading-relaxed">
        <p className="font-semibold">Richiesta inviata.</p>
        <p className="text-muted-foreground mt-2">
          Ti chiameremo al numero pubblico del locale per confermare che sei il
          titolare. Dopo la verifica potrai aggiornare foto, orari e menu.
        </p>
      </div>
    );
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="flex flex-col gap-4"
      >
        <FormField
          control={form.control}
          name="contactName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nome e cognome</FormLabel>
              <FormControl>
                <Input autoComplete="name" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="role"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Ruolo nel locale (titolare, gestore...)</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Telefono</FormLabel>
                <FormControl>
                  <Input type="tel" autoComplete="tel" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input type="email" autoComplete="email" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <FormField
          control={form.control}
          name="message"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Cosa vuoi aggiornare? (facoltativo)</FormLabel>
              <FormControl>
                <Textarea rows={4} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" size="lg" disabled={isPending}>
          {isPending ? "Invio in corso..." : "Invia richiesta"}
        </Button>
      </form>
    </Form>
  );
}
