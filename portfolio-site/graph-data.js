/* Made by a script from my Obsidian notes. Project, group and topic names only. */
var GRAPH_DATA = {
 "groups": [
  {
   "id": "courses",
   "name": "LTU courses"
  },
  {
   "id": "games",
   "name": "Games"
  },
  {
   "id": "apps",
   "name": "Apps and websites"
  },
  {
   "id": "scratch",
   "name": "Built from scratch"
  },
  {
   "id": "more",
   "name": "Security, experiments and writing"
  }
 ],
 "projects": [
  {
   "id": "D0009E",
   "name": "D0009E Intro to programming",
   "group": "courses",
   "what": "Six Python assignments: functions, data structures, OOP and file I/O.",
   "topics": [
    "Python",
    "Data structures",
    "Object-oriented programming"
   ]
  },
  {
   "id": "D0010E",
   "name": "D0010E Object-oriented programming",
   "group": "courses",
   "what": "Six Java labs, from a custom ArrayList to a full event simulation.",
   "topics": [
    "Java",
    "Object-oriented programming",
    "Data structures",
    "Graph algorithms",
    "Simulation",
    "Games and interactivity"
   ]
  },
  {
   "id": "D0011E",
   "name": "D0011E Digital design",
   "group": "courses",
   "what": "A 32-bit MIPS processor, built up from a single full adder.",
   "topics": [
    "MIPS",
    "Computer architecture"
   ]
  },
  {
   "id": "D0012E",
   "name": "D0012E Algorithms and data structures",
   "group": "courses",
   "what": "Sorting with two stacks, x + y = z in quadratic time, and a tree that keeps itself balanced.",
   "topics": [
    "Python",
    "Algorithms",
    "Data structures",
    "Recursion"
   ]
  },
  {
   "id": "D0013E",
   "name": "D0013E Microcomputer engineering",
   "group": "courses",
   "what": "MIPS assembly, a pipelined CPU and a tiny multitasking kernel. Decode a hidden message.",
   "topics": [
    "MIPS",
    "Computer architecture",
    "C",
    "Rust",
    "Recursion",
    "Low-level programming"
   ]
  },
  {
   "id": "D0015E",
   "name": "D0015E Computer science and engineering",
   "group": "courses",
   "what": "Five modules, including a Hammurabi strategy game you can play.",
   "topics": [
    "Algorithms",
    "Writing",
    "Simulation",
    "Games and interactivity"
   ]
  },
  {
   "id": "kent",
   "name": "Kent",
   "group": "games",
   "what": "A card game about secret signals. You and a bot partner against bot teams.",
   "topics": [
    "TypeScript",
    "React",
    "Testing",
    "Games and interactivity"
   ]
  },
  {
   "id": "hero-fight",
   "name": "HeroFight",
   "group": "games",
   "what": "A turn-based RPG: pick a class, clear the rooms, beat the dragon.",
   "topics": [
    "C sharp",
    "Object-oriented programming",
    "Games and interactivity"
   ]
  },
  {
   "id": "fly-game",
   "name": "The Fly",
   "group": "games",
   "what": "Click the fly before it gets away. A simple test of your reflexes.",
   "topics": [
    "JavaScript",
    "HTML and CSS",
    "Games and interactivity"
   ]
  },
  {
   "id": "tic-tac-toe",
   "name": "Tic-Tac-Toe",
   "group": "games",
   "what": "The classic game against a bot or a friend. End project for Programming 2.",
   "topics": [
    "JavaScript",
    "HTML and CSS",
    "Games and interactivity"
   ]
  },
  {
   "id": "hifz-tracker",
   "name": "Hifz Tracker",
   "group": "apps",
   "what": "Plan and track memorizing the Quran, with an AI that can only suggest.",
   "topics": [
    "TypeScript",
    "React",
    "Databases",
    "Authentication",
    "Testing",
    "Language models"
   ]
  },
  {
   "id": "streak",
   "name": "Streak",
   "group": "apps",
   "what": "A calm habit tracker. One tap a day, synced across devices.",
   "topics": [
    "TypeScript",
    "React",
    "Databases",
    "Authentication",
    "Testing"
   ]
  },
  {
   "id": "code-review",
   "name": "Code Review",
   "group": "apps",
   "what": "Paste code, share the link and comment on any line in real time.",
   "topics": [
    "React",
    "Node.js",
    "Databases",
    "Authentication",
    "Real-time and WebSockets"
   ]
  },
  {
   "id": "login-system",
   "name": "Login and signup system",
   "group": "apps",
   "what": "A login and signup flow built from scratch for Programming 2.",
   "topics": [
    "JavaScript",
    "HTML and CSS",
    "Authentication"
   ]
  },
  {
   "id": "islam-kindles",
   "name": "Islam Kindles",
   "group": "apps",
   "what": "A practice website for exploring layout and structure.",
   "topics": [
    "HTML and CSS"
   ]
  },
  {
   "id": "name-checker",
   "name": "Name Checker",
   "group": "apps",
   "what": "The first website I ever made. Where it all started.",
   "topics": [
    "JavaScript",
    "HTML and CSS"
   ]
  },
  {
   "id": "airplane-simulator",
   "name": "Airport Simulator",
   "group": "scratch",
   "what": "Planes hold, land, taxi and take off, animated from the real program.",
   "topics": [
    "C++",
    "Data structures",
    "Simulation",
    "Object-oriented programming"
   ]
  },
  {
   "id": "ray-tracer",
   "name": "Ray Tracer",
   "group": "scratch",
   "what": "Matte, metal and glass spheres, path traced live in your browser.",
   "topics": [
    "C++",
    "Math",
    "Recursion",
    "Simulation"
   ]
  },
  {
   "id": "interpreter",
   "name": "Lox Interpreter",
   "group": "scratch",
   "what": "A small programming language you can write and run on the page.",
   "topics": [
    "Java",
    "C",
    "Recursion",
    "Object-oriented programming"
   ]
  },
  {
   "id": "neural-network",
   "name": "Neural Network",
   "group": "scratch",
   "what": "Draw a digit and a network trained from scratch guesses it.",
   "topics": [
    "Python",
    "Math"
   ]
  },
  {
   "id": "packet-analyser",
   "name": "Packet Analyser",
   "group": "scratch",
   "what": "Decodes network packets by hand, layer by layer.",
   "topics": [
    "C",
    "Networking",
    "Low-level programming"
   ]
  },
  {
   "id": "ctf",
   "name": "CTF Writeups",
   "group": "more",
   "what": "Ten solved security challenges, plus a live SQL injection one I built.",
   "topics": [
    "Python",
    "Security",
    "Databases",
    "Low-level programming"
   ]
  },
  {
   "id": "open-source",
   "name": "Lost acks in socket.io",
   "group": "more",
   "what": "What happens to a message when the connection drops? Tested with the real library.",
   "topics": [
    "JavaScript",
    "Real-time and WebSockets",
    "Testing",
    "Networking"
   ]
  },
  {
   "id": "technical-writing",
   "name": "Field Notes",
   "group": "more",
   "what": "Four posts on what I learned building and deploying apps.",
   "topics": [
    "Writing",
    "Node.js",
    "Databases",
    "Authentication",
    "Real-time and WebSockets"
   ]
  },
  {
   "id": "problem-solving",
   "name": "Problem Solving",
   "group": "more",
   "what": "LeetCode practice, with an animated Number of Islands search.",
   "topics": [
    "Python",
    "Algorithms",
    "Graph algorithms",
    "Recursion",
    "Data structures"
   ]
  }
 ]
};
