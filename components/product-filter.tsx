"use client";

import { Select } from "@base-ui/react/select";
import { Check, ChevronDown, SlidersHorizontal } from "lucide-react";
import { products } from "@/lib/shop-data";

const filterGroups = [
  {
    label: "Disponibilidad",
    options: ["Todas", "Disponibles", "Alcohólicas"].map((label) => ({
      label,
      value: label,
    })),
  },
  {
    label: "Marca",
    options: Array.from(new Set(products.map((product) => product.brand))).map(
      (brand) => ({ label: brand, value: `Marca:${brand}` }),
    ),
  },
  {
    label: "Formato",
    options: Array.from(
      new Set(
        products.map(
          (product) =>
            product.format.match(/\d+(?:\.\d+)? ?(?:ml|l)/i)?.[0] ??
            product.format,
        ),
      ),
    ).map((format) => ({
      label: `Formato ${format}`,
      value: `Formato:${format}`,
    })),
  },
];

const filterItems = filterGroups.flatMap((group) => group.options);

export function ProductFilter({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <Select.Root
      value={value}
      onValueChange={(next) => {
        if (next !== null) onChange(next);
      }}
      items={filterItems}
    >
      <Select.Trigger className="filter-trigger" aria-label="Filtrar productos">
        <SlidersHorizontal size={15} aria-hidden="true" />
        <Select.Value className="filter-value" />
        <Select.Icon className="filter-chevron">
          <ChevronDown size={15} />
        </Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Positioner
          className="filter-positioner"
          align="end"
          sideOffset={8}
          alignItemWithTrigger={false}
        >
          <Select.Popup className="filter-popup">
            <Select.List className="filter-options">
              {filterGroups.map((group) => (
                <Select.Group key={group.label}>
                  <Select.GroupLabel className="filter-group-label">
                    {group.label}
                  </Select.GroupLabel>
                  {group.options.map((option) => (
                    <Select.Item
                      key={option.value}
                      value={option.value}
                      className="filter-option"
                    >
                      <Select.ItemText>{option.label}</Select.ItemText>
                      <Select.ItemIndicator className="filter-check">
                        <Check size={15} />
                      </Select.ItemIndicator>
                    </Select.Item>
                  ))}
                </Select.Group>
              ))}
            </Select.List>
          </Select.Popup>
        </Select.Positioner>
      </Select.Portal>
    </Select.Root>
  );
}
