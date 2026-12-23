import type { Guide } from "@/lib/guide";

/* The Graphics settings guide's content, drawn by components/guide/GuidePage.
   The hardware rules come from Kuro's patch notes; "What to pick" is our
   editorial advice, one view per hardware tier. Old anchors #options,
   #kuro-advice and #our-picks are the section ids. */

export const guide: Guide = {
  title: "Graphics settings",
  sub: "The big graphics options, the hardware each one needs and the version that added it. No benchmark numbers: Kuro publishes none, and we don't invent them.",
  facts: [
    { value: "120", text: "FPS on PC, Mac and iPhone 18 Pro models, on the hardware Kuro lists." },
    { value: "6x", text: "DLSS 4.5 frame generation on RTX 50 cards." },
    { value: "1 to 10", text: "the 3.8 Render Distance slider on PC." },
    { value: "PSSR", text: "PS5 Pro upscaling, new in 3.8." },
  ],
  sections: [
    {
      id: "options",
      chip: "Options",
      title: "The big options",
      intro: "Every row is a hardware rule from Kuro's own patch notes. If your device isn't listed for an option, the game doesn't offer it.",
      kind: "rows",
      rows: [
        {
          lead: "120 FPS",
          tag: "PC, Mac, iPhone",
          text: "PC: a supported card and processor. NVIDIA RTX 30, 40 and 50 cards from the RTX 3060 up, RTX 20 cards from the 2070 up, and AMD RX 6600 XT and up. Mac: M3 Pro, M3 Max, M4 or M4 Pro. iPhone 18 Pro and Pro Max reach 120 FPS through Settings, Graphics, Frame Generation (new in 4.0). Kuro warns 120 FPS can cause performance problems, glitches or hardware errors on some hardware; if it does, switch it off. Since 1.2 on PC, 2.2 on Mac, 4.0 on iPhone 18 Pro models.",
        },
        {
          lead: "Ray tracing",
          tag: "PC",
          text: "NVIDIA RTX 20 (2070 and up), RTX 30 (3060 and up), RTX 40 or RTX 50 cards; AMD and Intel cards with ray tracing hardware and 10 GB or more of video memory (some AMD models are excluded); AMD RX 9000 series since 3.1, with Adrenalin driver 25.10.2 or newer. Kuro warns ray tracing adds a lot of load, so pick a level your device can carry. Since 2.1, widened in 2.3 and 3.1.",
        },
        {
          lead: "DLSS frame generation",
          tag: "PC, DirectX 12",
          text: "RTX 40 cards and up. RTX 50 cards get DLSS 4 Multi Frame Generation at 2x to 4x, and DLSS 4.5 adds 5x and 6x on RTX 50 (driver 595.97 or newer). Needs Windows hardware-accelerated GPU scheduling switched on. Since 2.1, 2.6 and 3.6.",
        },
        {
          lead: "FSR 3 frame generation",
          tag: "PC, DirectX 12",
          text: "AMD RX 6000 cards and newer. RX 5000 cards get FSR 3 upscaling without frame generation. Since 2.6.",
        },
        {
          lead: "XeSS frame generation",
          tag: "PC, DirectX 12",
          text: "XeSS 2 frame generation on every discrete Intel card. XeSS 3 runs at 2x, 3x or 4x on Intel Arc A and B series, DG1, and Iris Xe or Arc integrated graphics. Since 2.6 and 3.5.",
        },
        {
          lead: "Mobile frame generation",
          tag: "Phones",
          text: "Listed chips only. Vendor frame generation: Snapdragon 8 Elite; Dimensity 9400 and 9400+ (Vulkan on) and Snapdragon 8 Gen 5. Kuro's own frame generation is a beta that started on the Snapdragon 8s Gen 4, with the 8 Gen 3 and 8 Gen 2 planned; Snapdragon 8 Gen 5 joined in 3.6 and Dimensity 9300 and 9300+ in 3.7. On iOS, iPhone 18 Pro and Pro Max get Frame Generation to 120 FPS in 4.0. Since 2.3, widened through 4.0.",
        },
        {
          lead: "Graphics Quality: Performance or Quality",
          tag: "PS5 Pro, Xbox Series X",
          text: "A choice under Settings, Graphics, Graphics Quality: Performance favors a smoother game, Quality a sharper picture. Not on the standard PS5 or the Xbox Series S. Kuro hasn't published the frame rate or resolution of either mode. Since 3.8.",
        },
        {
          lead: "PSSR",
          tag: "PS5 Pro",
          text: "PlayStation Spectral Super Resolution, toggled under Settings, Graphics, PSSR. Kuro says it makes the image clearer at display resolutions up to 4K. Since 3.8.",
        },
        {
          lead: "Render Distance slider",
          tag: "PC",
          text: "A slider from 1 to 10 replaces the old Default, Far and Farthest presets; higher values draw the world further out. The presets arrived in 3.2; the slider is new in 3.8.",
        },
        {
          lead: "HDR",
          tag: "Not released",
          text: "Announced for Version 3.1, then held back in the 3.1 patch notes because it had not met the required standard. No newer Kuro post gives a date, so it isn't in the game yet.",
        },
      ],
    },
    {
      id: "kuro-advice",
      chip: "Kuro's advice",
      title: "What Kuro advises",
      intro: "Before our picks: the guidance straight from the patch notes.",
      kind: "rows",
      rows: [
        {
          lead: "Start from Kuro's preset",
          text: "Version 3.1 added a Recommended Settings button at the bottom right of the Graphics menu, tuned to your hardware.",
        },
        {
          lead: "Frame generation needs a decent base frame rate",
          text: "Kuro warns that with a low native frame rate it raises the number but can add input lag and display problems.",
        },
        {
          lead: "4.0 smoothness and storage",
          text: "Kuro targeted smoothness in 4.0 across exploration, combat and skill casts, with gains varying by platform. On mobile, shader compilation can run while resources download; iOS and Vulkan Android compile in the background. Resource compression shrinks the installed PC client by about 20 GB against 3.8, and Mac gained categorized downloads plus Settings, Other, Resource Cleanup.",
        },
        {
          lead: "Watch the setup load indicator",
          text: "Under Settings, Graphics (added in 2.6), it shows how hard your current settings push your PC.",
        },
      ],
    },
    {
      id: "our-picks",
      chip: "What to pick",
      title: "What to pick",
      intro: "These picks are ours: editorial advice, not Kuro's and not measured benchmarks.",
      kind: "switch",
      options: [
        {
          id: "high-end",
          label: "High-end PC",
          sub: "RTX 50, RTX 4080 and up",
          rows: [
            {
              lead: "120 FPS and DLSS Quality",
              text: "Turn on 120 FPS if your card and processor unlock it, and use DLSS Quality with frame generation at 2x first. Reach for 4x to 6x only if motion still feels rough.",
            },
            { lead: "Ray tracing at Medium", text: "The sweet spot. High is there if your card shrugs Medium off." },
            { lead: "Render Distance high", text: "High-end PCs are what the top of the slider is built for." },
          ],
        },
        {
          id: "mid-range",
          label: "Mid-range PC",
          sub: "RTX 3060 to 4060, RX 6600 XT to 7700 class",
          rows: [
            {
              lead: "A steady 60 FPS",
              text: "Or 120 if the game offers it and it holds. A steady rate beats a higher one that swings.",
            },
            {
              lead: "Upscaling on Quality",
              text: "Use your card maker's upscaler (DLSS, FSR or XeSS) on Quality, and frame generation if your card supports it.",
            },
            {
              lead: "Ray tracing off",
              text: "Game8 advises the same for lower specs. Keep Render Distance in the middle of the slider.",
            },
          ],
        },
        {
          id: "older",
          label: "Older PC and phones",
          sub: "Minimum-spec PC, most phones",
          rows: [
            {
              lead: "Kuro's Recommended Settings",
              text: "On PC near the minimum spec (GTX 1060 class), start from the Recommended Settings button and lower shadows before anything else.",
            },
            {
              lead: "Medium and Auto FPS on phones",
              text: "Game8's advice matches ours: Medium is the sensible preset. Turn on Auto FPS so a hot phone lowers settings instead of stuttering.",
            },
            {
              lead: "Frame generation if your chip is listed",
              text: "Kuro says its own frame generation reaches up to 60 FPS while using less power than native 60.",
            },
          ],
        },
        {
          id: "console",
          label: "Console",
          sub: "PS5 Pro and Xbox Series X",
          rows: [
            {
              lead: "Performance or Quality",
              text: "Pick Performance for combat-heavy play and Quality when you're exploring or taking photos. That is the trade Kuro describes; the modes' frame rates aren't published.",
            },
            { lead: "PSSR on PS5 Pro", text: "It is there to keep the picture clear up to 4K." },
            { lead: "Standard PS5 and Series S", text: "No graphics mode choice as of 3.8: there is nothing to set." },
          ],
        },
      ],
    },
  ],
  sources:
    "Sources, checked Dec 22, 2026: Kuro Games patch notes for Versions 1.2 to 4.0 (3.8 added the console Graphics Quality option, PSSR and the PC Render Distance slider; 4.0 added iPhone 18 Pro frame generation, smoothness work, mobile shader compilation and storage compression); SenseOS, “WuWa Graphics Settings: Ray Tracing, DLSS, 120 FPS” (checked against Kuro's posts up to Nov 15, 2026); Game8, “Best Settings for PC and Mobile”. Where the sources don't say (console mode frame rates, a full processor list for 120 FPS, an HDR date), this page says so instead of guessing.",
};
