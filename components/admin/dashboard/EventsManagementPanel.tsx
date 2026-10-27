"use client";

import { addEventCard } from "@/app/actions/dashboard";
import type { EventsData } from "@/lib/types";
import { AdminButton, AdminInput } from "../AdminFormControls";
import { DragDropInput } from "../DragDropInput";
import { dateInputValue } from "./utils";
import type { ActionRunner } from "./types";

type EventsManagementPanelProps = {
  eventsData: EventsData;
  pending: boolean;
  runAction: ActionRunner;
  onEditCard: (index: number) => void;
};

export function EventsManagementPanel({ eventsData, pending, runAction, onEditCard }: EventsManagementPanelProps) {
  return (
          <section className="relative overflow-hidden rounded-[2rem] border border-black/10 bg-white/55 p-8 shadow-[0_40px_120px_rgba(0,0,0,0.18)] backdrop-blur-2xl">
            <h2 className="font-[Arial,sans-serif] text-2xl font-bold tracking-normal text-black">
              Event Registration
            </h2>
            <p className="mt-2 font-[Arial,sans-serif] text-sm leading-6 text-black/60">
              Add event cards and modal carousel images for the public homepage.
            </p>

            <form action={runAction(addEventCard)} className="mt-8 space-y-4 font-[Arial,sans-serif]">
              <AdminInput label="Event Title" name="title" placeholder="Bukber Ikastara Semarang 2025" required />
              <AdminInput label="Event Date" name="eventDate" type="date" />
              <div className="block">
                <span className="mb-1 block text-sm font-bold text-black/70">Registration</span>
                <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                  <input type="date" name="registrationStart" aria-label="Registration start date" className="h-14 w-full rounded-2xl border border-black/15 bg-white/70 px-4 text-base text-black shadow-inner outline-none transition focus:border-black focus:bg-white" />
                  <span className="hidden sm:inline font-bold text-black/50">-</span>
                  <input type="date" name="registrationEnd" aria-label="Registration end date" className="h-14 w-full rounded-2xl border border-black/15 bg-white/70 px-4 text-base text-black shadow-inner outline-none transition focus:border-black focus:bg-white" />
                </div>
              </div>
              <label className="block">
                <span className="mb-1 block text-sm font-bold text-black/70">Event Description</span>
                <textarea
                  name="description"
                  rows={4}
                  className="w-full resize-none rounded-2xl border border-black/15 bg-white/70 px-4 py-3 text-base text-black shadow-inner outline-none transition focus:border-black focus:bg-white placeholder:text-black/50 placeholder:font-normal"
                />
              </label>
              
              <AdminInput label="Form URL (for Google Form / Registration)" name="formUrl" />
              
              <div className="pt-4 border-t border-black/10">
                <DragDropInput name="images" label="Carousel Images" accept="image/jpeg, image/png, image/webp, image/avif" multiple={true} />
              </div>
              
              <AdminButton pending={pending}>Add Event Card</AdminButton>
            </form>

            <div className="mt-8 space-y-3 border-t border-black/20 pt-6 font-[Arial,sans-serif]">
              <h3 className="font-[Arial,sans-serif] text-base font-normal italic text-black">Latest Update</h3>
              {eventsData.cards.map((card, index) => (
                <button 
                  key={`${card.title}-${index}`}
                  type="button"
                  onClick={() => onEditCard(index)}
                  className="w-full text-left rounded-2xl border border-black/10 bg-white/60 shadow-sm p-4 text-sm transition-all hover:bg-white/80 hover:shadow-md cursor-pointer"
                >
                  <p className="font-bold text-black">{card.title}</p>
                  {card.eventDate && <p className="mt-1 text-black/55">Date: {dateInputValue(card.eventDate)}</p>}
                </button>
              ))}
            </div>
          </section>
  );
}
