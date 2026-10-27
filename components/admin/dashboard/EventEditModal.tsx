"use client";

import { updateEventCard, deleteEventImage, deleteEventCard } from "@/app/actions/dashboard";
import type { EventCard } from "@/lib/types";
import { AdminInput } from "../AdminFormControls";
import { DragDropInput } from "../DragDropInput";
import { dateInputValue } from "./utils";
import type { ActionRunner } from "./types";

type EventEditModalProps = {
  editingCardIndex: number;
  editingCard: EventCard;
  pending: boolean;
  runAction: ActionRunner;
  onClose: () => void;
};

export function EventEditModal({ editingCardIndex, editingCard, pending, runAction, onClose }: EventEditModalProps) {
  return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/40 backdrop-blur-md px-4 py-8">
          <div className="relative w-full max-w-4xl max-h-[95vh] overflow-y-auto rounded-3xl border border-black/10 bg-white/80 p-6 sm:p-8 shadow-2xl backdrop-blur-lg">
            <button 
              type="button" 
              onClick={() => onClose()}
              className="absolute right-6 top-6 z-10 text-black/50 hover:text-black bg-white/50 rounded-full p-1"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
            </button>
            <h2 className="mb-6 font-[Arial,sans-serif] text-2xl font-bold text-black">Edit Event Card</h2>
            <form action={runAction(updateEventCard)} className="font-[Arial,sans-serif]">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
                {/* Left Column */}
                <div className="space-y-4">
                  <input type="hidden" name="index" value={editingCardIndex} />
                  <input type="hidden" name="imgStr" value={editingCard.img} />
                  <AdminInput label="Event Title" name="title" defaultValue={editingCard.title} required />
                  <AdminInput label="Event Date" name="eventDate" type="date" defaultValue={dateInputValue(editingCard.eventDate)} />
                  <div className="block">
                    <span className="mb-1 block text-sm font-bold text-black/70">Registration</span>
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                      <input type="date" name="registrationStart" defaultValue={dateInputValue(editingCard.registrationStart)} className="h-14 w-full rounded-2xl border border-black/15 bg-white/70 px-4 text-base text-black shadow-inner outline-none transition focus:border-black focus:bg-white" />
                      <span className="hidden sm:inline font-bold text-black/50">-</span>
                      <input type="date" name="registrationEnd" defaultValue={dateInputValue(editingCard.registrationEnd)} className="h-14 w-full rounded-2xl border border-black/15 bg-white/70 px-4 text-base text-black shadow-inner outline-none transition focus:border-black focus:bg-white" />
                    </div>
                  </div>
                  <label className="block">
                    <span className="mb-1 block text-sm font-bold text-black/70">Event Description</span>
                    <textarea
                      name="description"
                      rows={4}
                      defaultValue={editingCard.description || ""}
                      className="w-full resize-none rounded-2xl border border-black/15 bg-white/70 px-4 py-3 text-base text-black shadow-inner outline-none transition focus:border-black focus:bg-white placeholder:text-black/50 placeholder:font-normal"
                    />
                  </label>
                  
                  <AdminInput label="Form URL (for Google Form / Registration)" name="formUrl" defaultValue={editingCard.formUrl || ""} />
                </div>
                
                {/* Right Column */}
                <div className="space-y-4 lg:border-l lg:border-black/10 lg:pl-8">
                  <div className="pt-2">
                    <DragDropInput name="images" label="Add more images carousel" accept="image/jpeg, image/png, image/webp, image/avif" multiple={true} />
                  </div>
                  
                  {editingCard.carouselImages && editingCard.carouselImages.length > 0 && (
                    <div className="mt-4 space-y-3 font-[Arial,sans-serif]">
                      <h3 className="font-[Arial,sans-serif] text-sm font-normal italic text-black">Delete carousel images</h3>
                      <div className="max-h-[200px] overflow-y-auto space-y-2 pr-2 border border-black/5 rounded-xl bg-black/5 p-2">
                        {editingCard.carouselImages.map((img, i) => (
                          <div key={`${img}-${i}`} className="flex items-center justify-between rounded-lg border border-black/10 bg-white p-2 text-sm shadow-sm gap-4">
                            <div className="w-20 h-12 overflow-hidden rounded bg-black/5 shrink-0 flex items-center justify-center">
                              <img src={img} alt={`Carousel image ${i + 1}`} className="max-w-full max-h-full object-contain" />
                            </div>
                            <button 
                              type="button" 
                              onClick={() => {
                                const fd = new FormData();
                                fd.append('eventIndex', String(editingCardIndex));
                                fd.append('imageUrl', img);
                                runAction(deleteEventImage)(fd);
                              }}
                              disabled={pending} 
                              className="font-bold text-red-600 hover:opacity-60 transition-opacity shrink-0 text-xs px-2 py-1 rounded bg-red-50"
                            >
                              Delete
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  <div className="flex justify-center space-x-6 pt-8 pb-4 lg:pb-0 border-t border-black/10 mt-6 lg:border-none lg:mt-auto">
                    <button
                      type="submit"
                      disabled={pending}
                      className="font-[Arial,sans-serif] text-base font-bold text-green-600 bg-transparent transition-all duration-300 hover:opacity-60 hover:scale-105 disabled:cursor-wait disabled:opacity-50"
                    >
                      {pending ? "Saving..." : "Update"}
                    </button>
                    <button
                      formAction={runAction(deleteEventCard)}
                      disabled={pending}
                      className="font-[Arial,sans-serif] text-base font-bold text-red-600 bg-transparent transition-all duration-300 hover:opacity-60 hover:scale-105 disabled:cursor-wait disabled:opacity-50"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            </form>
          </div>
        </div>
  );
}
