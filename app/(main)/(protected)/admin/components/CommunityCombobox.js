"use client";

import React, { useState } from "react";
import { Check, ChevronsUpDown, Building2 } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/ui/command";

export function CommunityCombobox({ communities = [], selectedId, onSelect }) {
    const [open, setOpen] = useState(false);

    const selectedCommunity = communities.find((c) => c.id === selectedId);

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <button
                    type="button"
                    role="combobox"
                    aria-expanded={open}
                    className="w-full sm:w-72 bg-[#141416] border border-white/10 hover:border-white/20 text-[#F2F1ED] px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-all cursor-pointer select-none"
                >
                    <span className="truncate flex items-center gap-2">
                        <Building2 size={14} className="text-[#8B8B8F] shrink-0" />
                        {selectedCommunity ? `c/${selectedCommunity.slug}` : "All Communities"}
                    </span>
                    <ChevronsUpDown size={14} className="text-[#8B8B8F] shrink-0 ml-2" />
                </button>
            </PopoverTrigger>
            <PopoverContent className="w-[280px] p-0 bg-[#18181B] border border-white/10 text-[#F2F1ED] shadow-xl rounded-xl z-50">
                <Command className="bg-[#18181B] text-[#F2F1ED]">
                    <CommandInput
                        placeholder="Search communities..."
                        className="text-xs text-[#F2F1ED] placeholder-[#8B8B8F]"
                    />
                    <CommandList className="max-h-60 scrollbar-thin overflow-y-auto">
                        <CommandEmpty className="py-4 text-center text-xs text-[#8B8B8F]">
                            No community found.
                        </CommandEmpty>
                        <CommandGroup>
                            <CommandItem
                                value="all_communities"
                                onSelect={() => {
                                    onSelect("");
                                    setOpen(false);
                                }}
                                className="text-xs text-[#F2F1ED] hover:bg-white/10 cursor-pointer flex items-center justify-between py-2 px-3"
                            >
                                <span className="font-semibold">All Communities</span>
                                {!selectedId && <Check size={14} className="text-[#F9F3E9]" />}
                            </CommandItem>
                            {communities.map((comm) => {
                                const isSelected = comm.id === selectedId;
                                return (
                                    <CommandItem
                                        key={comm.id}
                                        value={`${comm.slug} ${comm.name}`}
                                        onSelect={() => {
                                            onSelect(comm.id);
                                            setOpen(false);
                                        }}
                                        className="text-xs text-[#F2F1ED] hover:bg-white/10 cursor-pointer flex items-center justify-between py-2 px-3"
                                    >
                                        <div className="flex flex-col truncate">
                                            <span className="font-bold text-[#F2F1ED]">c/{comm.slug}</span>
                                            <span className="text-[10px] text-[#8B8B8F] truncate">{comm.name}</span>
                                        </div>
                                        {isSelected && <Check size={14} className="text-[#F9F3E9] shrink-0" />}
                                    </CommandItem>
                                );
                            })}
                        </CommandGroup>
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    );
}
