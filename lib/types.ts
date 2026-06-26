export type EventCard = {
  img: string;
  title: string;
  countdown?: string;
  eventDate?: string;
  registrationStart?: string;
  registrationEnd?: string;
  description?: string;
  carouselImages?: string[];
  formUrl?: string;
};

export type EventsData = {
  cards: EventCard[];
};

export type CashflowTransaction = {
  amount: number;
  desc: string;
};

export type CashflowData = {
  year: number;
  month: number;
  startingBalance: number;
  transactions: Record<string, CashflowTransaction>;
};
