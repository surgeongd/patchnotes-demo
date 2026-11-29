/* Customize the site and publish releases here. Dates use YYYY-MM-DD. */
window.PATCH_NOTES = {
  settings: {
    brand: "PatchNotes",
    pageTitle: "Patch notes",
    introLabel: "Game changelog",
    introDescription: "All the latest updates, improvements, and fixes in one place.",
    locale: "en-US",
    defaultTheme: "dark", // "dark", "light", or "system"
    themeStorageKey: "patchnotes-theme",
    fallbackHeroImage: "assets/beyond-the-rift.webp"
  },

  types: {
    major: { label: "Major update", filter: "Major updates", tone: "coral" },
    minor: { label: "Minor update", filter: "Minor updates", tone: "violet" },
    hotfix: { label: "Hotfix", filter: "Hotfixes", tone: "amber" }
  },

  // IDs are permanent URL slugs. Keep them unique and use lowercase letters,
  // numbers, and hyphens. The newest release by date appears in the hero.
  releases: [
    {
      id: "v2-4-0",
      version: "v2.4.0",
      type: "major",
      date: "2026-11-19",
      title: "Beyond the Rift",
      summary: "The Rift is open. Explore a new frontier, take on Rift Expeditions, and earn a fresh set of rewards.",
      heroImage: "assets/beyond-the-rift.webp",
      sections: [
        { title: "New content", items: [
          "Explore the Ember Reach, a new zone with three outposts and two hidden routes.",
          "Play Rift Expeditions solo or in a squad of up to three players.",
          "Earn the Gatewatch armor set by completing the Expedition reward track."
        ] },
        { title: "Gameplay improvements", items: [
          "Added a practice range to the loadout screen so you can try gear before deploying.",
          "Increased the rewards for completing optional objectives on higher difficulties."
        ] },
        { title: "Bug fixes", items: [
          "Fixed a matchmaking issue that could leave a full squad waiting after a failed join attempt.",
          "Quest markers now refresh when you return to a previously visited zone."
        ] }
      ]
    },
    {
      id: "v2-3-2",
      version: "v2.3.2",
      type: "hotfix",
      date: "2026-11-05",
      title: "Stability & matchmaking fixes",
      summary: "Crash fixes, quicker squad reconnects, and a fix for missing end-of-match rewards.",
      sections: [
        { title: "Bug fixes", items: [
          "Resolved a crash that could occur on the results screen after a teammate disconnected.",
          "Players who reconnect to their squad now return to their previous slot.",
          "Fixed missing end-of-match rewards when the squad leader left during the results screen."
        ] }
      ]
    },
    {
      id: "v2-3-1",
      version: "v2.3.1",
      type: "minor",
      date: "2026-10-22",
      title: "Loadout presets",
      summary: "Save favorite builds, compare equipment, and swap presets before your next deployment.",
      sections: [
        { title: "New features", items: [
          "Save and name up to six loadout presets per character.",
          "Compare gear stats directly in the inventory with the new comparison panel."
        ] },
        { title: "Quality of life", items: [
          "The inventory remembers your last used sorting preference.",
          "Controllers now retain focus on the selected item after equipping it."
        ] }
      ]
    },
    {
      id: "v2-3-0",
      version: "v2.3.0",
      type: "major",
      date: "2026-09-24",
      title: "Echoes of the frontier",
      summary: "A new story chapter, weekly contracts, and an overhaul of the traversal system.",
      sections: [
        { title: "New content", items: [
          "Follow a new story chapter from the station to the abandoned frontier relay.",
          "Pick up weekly contracts from the station board to earn material caches."
        ] },
        { title: "Gameplay improvements", items: [
          "Vaulting carries more forward momentum on low obstacles.",
          "Grapple anchor points now use a consistent visual marker across every zone."
        ] }
      ]
    },
    {
      id: "v2-2-4",
      version: "v2.2.4",
      type: "hotfix",
      date: "2026-08-13",
      title: "Co-op progression fix",
      summary: "Shared objectives now award progress consistently to all eligible squad members.",
      sections: [
        { title: "Bug fixes", items: [
          "Shared objectives now award progress after a player rejoins a co-op mission.",
          "Fixed an incorrect completion marker when replaying a contract with a new squad."
        ] }
      ]
    },
    {
      id: "v2-2-0",
      version: "v2.2.0",
      type: "minor",
      date: "2026-07-02",
      title: "A smoother orbit",
      summary: "Faster travel between outposts, expanded subtitle settings, and clearer map markers.",
      sections: [
        { title: "Quality of life", items: [
          "Added unlocked outposts to the fast-travel menu.",
          "Expanded subtitle settings with text size and background opacity controls.",
          "Map markers now use distinct shapes for vendors, contracts, and objectives."
        ] }
      ]
    },
    {
      id: "v2-1-1",
      version: "v2.1.1",
      type: "hotfix",
      date: "2025-12-11",
      title: "Checkpoint hotfix",
      summary: "Checkpoint saves and objective markers behave more reliably when revisiting a mission.",
      sections: [
        { title: "Bug fixes", items: [
          "Fixed an obsolete checkpoint being selected after replaying the Relay mission.",
          "Recovered objectives now restore their map marker on the first load."
        ] }
      ]
    },
    {
      id: "v2-1-0",
      version: "v2.1.0",
      type: "minor",
      date: "2025-11-20",
      title: "Outpost improvements",
      summary: "Updated vendor inventories, improved controller navigation, and an expanded training area.",
      sections: [
        { title: "Improvements", items: [
          "Added moving targets and a reset switch to the outpost training area.",
          "Vendor inventories are grouped by equipment slot.",
          "Updated controller navigation to keep focus inside the active outpost menu."
        ] }
      ]
    }
  ]
};
