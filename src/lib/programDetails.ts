export type ProgramDetail={intro:string;objectives:string[];practice:string;pathways:string};
export const programDetails:Record<string,ProgramDetail>={
  "Digital Skills": {
    "intro": "Digital literacy is a foundation for modern education, communication and business. This program introduces the tools and habits needed to use computers productively, organize information, create professional documents and work responsibly online. The online learning pathway combines topic-based study, practice and reviewed assignments.",
    "objectives": [
      "Build confidence with computers, file management and everyday office applications.",
      "Develop practical skills in spreadsheets, presentations, collaboration and online research.",
      "Explore artificial intelligence, digital marketing, cybersecurity and freelancing responsibly."
    ],
    "practice": "Create documents, organize data in spreadsheets, prepare presentations and complete module assignments that demonstrate your understanding.",
    "pathways": "Office productivity, administrative support, digital entrepreneurship and further technology learning."
  },
  "Website Development": {
    "intro": "Website development combines creative design with technical problem-solving. This area introduces how websites are planned, structured, styled and published, with an emphasis on responsive layouts, usable interfaces and responsible development.",
    "objectives": [
      "Understand HTML, CSS and JavaScript fundamentals.",
      "Explore mobile-friendly design, accessibility and version control.",
      "Learn about hosting, deployment and maintaining a website."
    ],
    "practice": "Possible projects include a personal portfolio, an informational website or a simple business landing page.",
    "pathways": "Web design, front-end development, website maintenance and digital freelance services."
  },
  "Arts": {
    "intro": "Creative arts offer ways to communicate ideas, express identity and explore culture. This area encourages observation, experimentation and the development of a personal creative style through visual work.",
    "objectives": [
      "Explore drawing, painting, sculpture and mixed media.",
      "Develop composition, visual storytelling and creative expression.",
      "Learn to reflect on work and present a portfolio."
    ],
    "practice": "Possible activities include sketches, paintings, design studies and creative portfolio pieces.",
    "pathways": "Visual arts, illustration, creative design and cultural entrepreneurship."
  },
  "Languages": {
    "intro": "Communication supports learning, relationships and participation in wider communities. This area focuses on developing confidence in language use, clear expression and the ability to communicate appropriately in different situations.",
    "objectives": [
      "Strengthen listening, reading, writing and speaking skills.",
      "Explore English, French and Kinyarwanda communication.",
      "Practice presentations, conversation and public speaking."
    ],
    "practice": "Possible exercises include everyday dialogues, short written texts and prepared presentations.",
    "pathways": "Further language study, customer communication, education and public-facing work."
  },
  "Photography": {
    "intro": "Photography combines technical knowledge with visual awareness. This area explores how light, composition and timing can communicate a message and document people, places and events responsibly.",
    "objectives": [
      "Understand camera settings, framing and lighting.",
      "Explore portrait, documentary and creative photography.",
      "Practice image selection, editing and ethical presentation."
    ],
    "practice": "Possible projects include a themed photo series, portrait studies and a small visual portfolio.",
    "pathways": "Event photography, visual communication, media production and freelance creative work."
  },
  "Videography": {
    "intro": "Video production brings together storytelling, planning, camera work, sound and editing. This area encourages clear communication through moving images and thoughtful production choices.",
    "objectives": [
      "Explore scriptwriting, storyboarding and production planning.",
      "Develop basic filming, audio recording and editing techniques.",
      "Understand responsible publication and visual storytelling."
    ],
    "practice": "Possible projects include a short interview, documentary clip or informational video.",
    "pathways": "Video editing, content creation, audiovisual production and digital communication."
  },
  "Sports (Volleyball & Basketball)": {
    "intro": "Sports development encourages physical activity, teamwork, discipline and fair play. Volleyball and basketball offer opportunities to develop coordination, decision-making and communication in a team environment.",
    "objectives": [
      "Explore fundamental movement, ball-handling and game skills.",
      "Understand team roles, rules and sportsmanship.",
      "Develop consistent practice habits and safe participation."
    ],
    "practice": "Possible supervised activities include skill drills, team exercises and match situations.",
    "pathways": "Continued athletic development, community sport and further coaching education."
  },
  "Martial Arts (KungFu & Karate)": {
    "intro": "Martial arts emphasize disciplined practice, respect, coordination and self-control. This area focuses on responsible physical development and learning under appropriate supervision.",
    "objectives": [
      "Explore basic movement, balance and controlled techniques.",
      "Develop concentration, fitness and respect for training partners.",
      "Understand safe practice, self-discipline and non-aggressive conduct."
    ],
    "practice": "Possible supervised activities include warm-ups, movement sequences and controlled practice appropriate to the learner's level.",
    "pathways": "Continued martial arts study, personal fitness and supervised sports development."
  },
  "Business / Financial Literacy": {
    "intro": "Financial literacy and entrepreneurship help young people understand everyday money decisions and explore how ideas can become sustainable activities. The focus is on planning, informed choices and responsible resource management.",
    "objectives": [
      "Understand budgeting, saving and basic financial records.",
      "Explore customer needs, business models and pricing concepts.",
      "Develop practical planning and decision-making skills."
    ],
    "practice": "Possible exercises include a personal budget, a simple business plan and a basic cost-and-revenue worksheet.",
    "pathways": "Small business development, entrepreneurship, administrative roles and further business study."
  },
  "Coaching & Refereeing": {
    "intro": "Coaches and referees help create organized, fair and supportive sporting environments. This area explores communication, leadership and the responsible application of rules to support participants' development.",
    "objectives": [
      "Understand the roles and responsibilities of coaches and officials.",
      "Explore session planning, feedback and participant safety.",
      "Develop knowledge of fair play, game rules and decision-making."
    ],
    "practice": "Possible supervised exercises include planning a practice session, reviewing game situations and discussing officiating decisions.",
    "pathways": "Community sport support, further coaching education and recognized officiating training where available."
  }
};

export const stemProjectDetails:ProgramDetail={
    "intro": "Science, Technology, Engineering and Mathematics encourage young people to ask questions, investigate problems and develop practical solutions. The focus is on connecting scientific understanding with creative technical ideas that address everyday needs.",
    "objectives": [
      "Explore scientific inquiry and evidence-based problem-solving.",
      "Understand basic engineering, programming, AI and connected-device concepts.",
      "Develop an approach to designing, testing and improving solutions."
    ],
    "practice": "Possible projects include simple prototypes, sensor-based demonstrations and research into community challenges.",
    "pathways": "Further study in science and engineering, technology projects and innovation activities."
  };
