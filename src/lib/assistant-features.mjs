// Change either switch independently. These are the only status settings:
// "Planned", "Coming soon" or "Available now".
export const MATE_STATUS = "Coming soon";
export const AI_RECEPTIONIST_STATUS = "Planned";

export const ASSISTANT_STATUSES = ["Planned", "Coming soon", "Available now"];

const mateCopy = {
  Planned: {
    text: "We're planning MATE, a voice assistant for TGD Trades. You'll be able to talk hands-free, look up your records, and ask MATE to add or change jobs, quotes and notes, or draft and send emails.",
    home: "We're planning MATE: you'll be able to talk hands-free, look up your records and prepare everyday admin by voice.",
  },
  "Coming soon": {
    text: "You'll be able to talk hands-free, look up your records, and ask MATE to add or change jobs, quotes and notes, or draft and send emails.",
    home: "You'll be able to talk hands-free, look up your records and prepare everyday admin by voice.",
  },
  "Available now": {
    text: "You can talk hands-free, look up your records, and ask MATE to add or change jobs, quotes and notes, or draft and send emails.",
    home: "You can talk hands-free, look up your records and prepare everyday admin by voice.",
  },
};

const receptionistCopy = {
  Planned: "We're working on a way for AI to answer your phone when you can't, take the details and pass them to you in the app.",
  "Coming soon": "You'll be able to let AI answer your phone when you can't, take the details and pass them to you in the app.",
  "Available now": "Let AI answer your phone when you can't, take the details and pass them to you in the app.",
};

// Both pages read from here, so a switch changes the label AND the tense.
// Available-now wording is ready for use only once that feature is released.
export function getAssistantFeatures({ mate = MATE_STATUS, receptionist = AI_RECEPTIONIST_STATUS } = {}) {
  for (const status of [mate, receptionist]) {
    if (!ASSISTANT_STATUSES.includes(status)) throw new Error(`Unknown assistant feature status: ${status}`);
  }
  const available = mate === "Available now";
  return {
    mate: {
      id: "mate", title: "MATE, your voice assistant", label: "A HAND WITH THE ADMIN",
      status: mate, ...mateCopy[mate],
      approval: available
        ? "MATE reads the action back to you. Nothing is changed or sent until you say yes."
        : "MATE will read the action back to you. Nothing will be changed or sent until you say yes.",
      extra: available
        ? "MATE is an optional extra that uses ElevenLabs for voice conversations."
        : "MATE will be an optional extra that uses ElevenLabs for voice conversations.",
      homeApproval: available
        ? "Nothing is changed or sent until you say yes."
        : "Nothing will be changed or sent until you say yes.",
      icon: "M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3Zm-7 8v1a7 7 0 0 0 14 0v-1M12 19v3m-4 0h8",
    },
    receptionist: {
      id: "ai-receptionist", title: "AI receptionist", label: "WHEN YOU CAN'T GET TO THE PHONE",
      status: receptionist, text: receptionistCopy[receptionist],
      icon: "M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3.1-8.7A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8 10a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2Z",
    },
  };
}
