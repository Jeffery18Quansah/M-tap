"use client";

import { XIcon } from "@phosphor-icons/react";

import { auditActions, auditActorTypes, auditEntityTypes, humanise } from "@/lib/audit";
import NativeSelect from "@/components/native-select";
import SearchInput from "@/components/search-input";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export interface AuditFilterValues {
  search: string;
  entityType: string;
  action: string;
  actorType: string;
  from: string;
  to: string;
}

interface AuditFiltersInterface {
  values: AuditFilterValues;
  onChange: (values: AuditFilterValues) => void;
  // Only passed when at least one filter is set.
  onClear?: () => void;
}

export default function AuditFilters({ values, onChange, onClear }: AuditFiltersInterface) {
  // functions
  const update = (field: keyof AuditFilterValues, value: string) => onChange({ ...values, [field]: value });

  return (
    <div className="flex flex-col gap-3">
      <SearchInput
        aria-label="Search by ID, code or staff email"
        placeholder="Tag UID, merchant code, terminal (POD_001), staff email or any ID"
        value={values.search}
        onChange={(event) => update("search", event.target.value)}
        className="lg:max-w-xl"
      />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:flex xl:flex-wrap xl:items-center">
        <NativeSelect
          aria-label="Entity type"
          value={values.entityType}
          onChange={(event) => update("entityType", event.target.value)}
          className="xl:w-44"
        >
          <option value="">All entities</option>
          {auditEntityTypes.map((type) => (
            <option key={type} value={type}>
              {humanise(type)}
            </option>
          ))}
        </NativeSelect>

        <NativeSelect
          aria-label="Action"
          value={values.action}
          onChange={(event) => update("action", event.target.value)}
          className="xl:w-56"
        >
          <option value="">All actions</option>
          {auditActions.map((action) => (
            <option key={action} value={action}>
              {humanise(action)}
            </option>
          ))}
        </NativeSelect>

        <NativeSelect
          aria-label="Actor type"
          value={values.actorType}
          onChange={(event) => update("actorType", event.target.value)}
          className="xl:w-44"
        >
          <option value="">All actors</option>
          {auditActorTypes.map((type) => (
            <option key={type} value={type}>
              {humanise(type)}
            </option>
          ))}
        </NativeSelect>

        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          From
          <Input
            type="date"
            value={values.from}
            max={values.to || undefined}
            onChange={(event) => update("from", event.target.value)}
            className="h-11 flex-1 rounded-2xl bg-card px-3 text-sm text-foreground xl:w-40"
          />
        </label>

        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          To
          <Input
            type="date"
            value={values.to}
            min={values.from || undefined}
            onChange={(event) => update("to", event.target.value)}
            className="h-11 flex-1 rounded-2xl bg-card px-3 text-sm text-foreground xl:w-40"
          />
        </label>

        {onClear && (
          <Button variant="ghost" className="h-11 rounded-full" onClick={onClear}>
            <XIcon data-icon="inline-start" />
            Clear filters
          </Button>
        )}
      </div>
    </div>
  );
}
