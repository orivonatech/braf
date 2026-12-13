# Binary to 7-segment virtual laboratory
- Public STEM project summary links to the sign-in-protected lab at /labs/bcd-decoder. Computer Fundamentals workshop links to the same lab.
- Original SVG functional diagram, all 16 inputs, direct digit selection, manual bit switches, play/pause and reset. No third-party images or video, backend changes, or external runtime dependencies.
- CD4511B normal-mode logic follows TI SCHS072B, page 4: https://www.ti.com/lit/ds/symlink/cd4511b.pdf. In particular 6 uses c,d,e,f,g; 9 uses a,b,c,f,g; 10–15 are blank. LT and BI HIGH and LE LOW assumed.
- No actual electrical timing/current simulation or hardware construction instructions. Practice activity is ungraded; existing course assessments and progress are unchanged.
- Tests cover all 16 codes, toggling, invalid BCD, reset and playback. Run repository lint, build, unit and browser tests before production acceptance.
