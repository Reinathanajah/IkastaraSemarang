export type ActionResult = { ok: boolean; message?: string };

export type ActionRunner = (action: (formData: FormData) => Promise<ActionResult>) => (formData: FormData) => void;
