"use client";

import { Minus, Plus } from "lucide-react";

interface CartQuantitySelectorProps {
  quantity: number;
  onChange: (nextQuantity: number) => void;
  min?: number;
  max?: number;
  disabled?: boolean;
  size?: "sm" | "md";
  itemName?: string;
}

export function CartQuantitySelector({
  quantity,
  onChange,
  min = 1,
  max = 99,
  disabled = false,
  size = "md",
  itemName = "item",
}: CartQuantitySelectorProps) {
  const decrement = () => {
    if (disabled || quantity <= min) return;
    onChange(quantity - 1);
  };

  const increment = () => {
    if (disabled || quantity >= max) return;
    onChange(quantity + 1);
  };

  const buttonDimensions = size === "sm" ? "h-8 w-8" : "h-10 w-10";
  const inputDimensions = size === "sm" ? "h-8 w-10 text-xs" : "h-10 w-12 text-sm";

  return (
    <div
      role="group"
      aria-label={`Quantity for ${itemName}`}
      className="inline-flex items-center rounded-lg border border-subtle/90 bg-obsidian/70 overflow-hidden"
    >
      <button
        type="button"
        onClick={decrement}
        disabled={disabled || quantity <= min}
        aria-label={`Decrease quantity of ${itemName}`}
        className={`inline-flex ${buttonDimensions} items-center justify-center text-latte hover:bg-roast/70 hover:text-cream transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-caramel`}
      >
        <Minus className="h-3.5 w-3.5" aria-hidden="true" />
      </button>

      <input
        type="number"
        min={min}
        max={max}
        disabled={disabled}
        value={quantity}
        aria-label={`Quantity of ${itemName}`}
        onChange={(event) => {
          const parsed = Number.parseInt(event.target.value, 10);
          if (Number.isNaN(parsed)) return;
          onChange(Math.max(min, Math.min(max, parsed)));
        }}
        className={`${inputDimensions} bg-transparent text-center font-semibold text-cream focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none`}
      />

      <button
        type="button"
        onClick={increment}
        disabled={disabled || quantity >= max}
        aria-label={`Increase quantity of ${itemName}`}
        className={`inline-flex ${buttonDimensions} items-center justify-center text-latte hover:bg-roast/70 hover:text-cream transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-caramel`}
      >
        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
