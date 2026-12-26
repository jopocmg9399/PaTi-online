import React from 'react';
import { Plus, Trash2, Copy, ExternalLink, Share2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { SocialNetworkId, SocialProfileEntry } from '../../types';
import {
  SOCIAL_NETWORK_OPTIONS,
  getSocialNetworkOption,
  makeSocialProfileId,
  resolveSocialProfileHref,
} from '../../utils/socialProfiles';

interface SocialProfilesEditorProps {
  value: SocialProfileEntry[];
  onChange: (next: SocialProfileEntry[]) => void;
  title?: string;
  description?: string;
  suggestions?: SocialProfileEntry[];
  suggestionsLabel?: string;
  maxItems?: number;
  disabled?: boolean;
}

export function SocialProfilesEditor({
  value,
  onChange,
  title = 'Redes Sociales',
  description = 'Elige las redes sociales que utilizas y agrega tu usuario, número o enlace. Puedes agregar varias (por ejemplo, una página y un grupo).',
  suggestions,
  suggestionsLabel = 'Cargar redes sugeridas',
  maxItems = 15,
  disabled = false,
}: SocialProfilesEditorProps) {
  const [newNetwork, setNewNetwork] = React.useState<SocialNetworkId>('facebook');

  const handleAdd = () => {
    if (disabled || value.length >= maxItems) return;
    const entry: SocialProfileEntry = {
      id: makeSocialProfileId('soc'),
      network: newNetwork,
      label: '',
      handleOrUrl: '',
    };
    onChange([...value, entry]);
  };

  const handleUpdate = (id: string, patch: Partial<SocialProfileEntry>) => {
    onChange(value.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  };

  const handleRemove = (id: string) => {
    onChange(value.filter((item) => item.id !== id));
  };

  const handleApplySuggestions = () => {
    if (!suggestions || suggestions.length === 0) return;
    const existingKeys = new Set(value.map((v) => `${v.network}:${v.handleOrUrl.trim().toLowerCase()}`));
    const additions = suggestions
      .filter((s) => !existingKeys.has(`${s.network}:${s.handleOrUrl.trim().toLowerCase()}`))
      .map((s) => ({ ...s, id: makeSocialProfileId('soc') }));
    if (additions.length === 0) {
      toast.info('Esas redes ya están en la lista.');
      return;
    }
    onChange([...value, ...additions].slice(0, maxItems));
    toast.success(`Se agregaron ${additions.length} redes sugeridas. Revisa y guarda los cambios.`);
  };

  const handleCopy = (val: string) => {
    if (!val.trim()) return;
    navigator.clipboard.writeText(val.trim());
    toast.success('Enlace o usuario copiado.');
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
        <div>
          <h4 className="text-xs font-black uppercase tracking-wider text-foreground flex items-center gap-1.5">
            <Share2 className="w-3.5 h-3.5 text-amber-500" />
            {title}
          </h4>
          <p className="text-[11px] text-muted-foreground mt-0.5">{description}</p>
        </div>
        {suggestions && suggestions.length > 0 && !disabled && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={handleApplySuggestions}
            className="h-7 rounded-xl text-[10px] font-bold shrink-0"
          >
            {suggestionsLabel}
          </Button>
        )}
      </div>

      {value.length === 0 ? (
        <div className="p-3.5 rounded-2xl border border-dashed border-border bg-muted/20 text-[11px] text-muted-foreground text-center">
          Aún no hay redes sociales registradas. Elige una red abajo y pulsa <strong>Agregar red</strong>.
        </div>
      ) : (
        <div className="space-y-2">
          {value.map((entry) => {
            const opt = getSocialNetworkOption(entry.network);
            const href = resolveSocialProfileHref(entry);
            return (
              <div
                key={entry.id}
                className="p-3 rounded-2xl bg-background border border-border grid grid-cols-1 sm:grid-cols-12 gap-2 items-end"
              >
                <div className="sm:col-span-3">
                  <Label className="text-[10px] font-bold text-muted-foreground">Red social</Label>
                  <select
                    disabled={disabled}
                    value={entry.network}
                    onChange={(e) => handleUpdate(entry.id, { network: e.target.value as SocialNetworkId })}
                    className="mt-1 w-full h-9 rounded-xl border border-input bg-background px-2.5 text-xs font-bold"
                  >
                    {SOCIAL_NETWORK_OPTIONS.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-3">
                  <Label className="text-[10px] font-bold text-muted-foreground">Etiqueta (opcional)</Label>
                  <Input
                    disabled={disabled}
                    value={entry.label || ''}
                    onChange={(e) => handleUpdate(entry.id, { label: e.target.value })}
                    placeholder="Ej. Página oficial / Grupo"
                    className="mt-1 h-9 rounded-xl text-xs"
                  />
                </div>
                <div className="sm:col-span-4">
                  <Label className="text-[10px] font-bold text-muted-foreground">Usuario, número o enlace *</Label>
                  <Input
                    disabled={disabled}
                    value={entry.handleOrUrl}
                    onChange={(e) => handleUpdate(entry.id, { handleOrUrl: e.target.value })}
                    placeholder={opt.placeholder}
                    className="mt-1 h-9 rounded-xl text-xs"
                  />
                </div>
                <div className="sm:col-span-2 flex items-center justify-end gap-1">
                  {entry.handleOrUrl.trim() && (
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8"
                      onClick={() => handleCopy(entry.handleOrUrl)}
                      title="Copiar"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </Button>
                  )}
                  {href && (
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center h-8 w-8 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground"
                      title="Abrir enlace"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                  {!disabled && (
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 text-rose-500 hover:bg-rose-500/10"
                      onClick={() => handleRemove(entry.id)}
                      title="Quitar red"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {!disabled && value.length < maxItems && (
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-1">
          <select
            value={newNetwork}
            onChange={(e) => setNewNetwork(e.target.value as SocialNetworkId)}
            className="h-9 rounded-xl border border-input bg-background px-3 text-xs font-bold sm:w-60"
          >
            {SOCIAL_NETWORK_OPTIONS.map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </select>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={handleAdd}
            className="h-9 rounded-xl text-xs font-bold gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            Agregar red ({value.length}/{maxItems})
          </Button>
        </div>
      )}
    </div>
  );
}
