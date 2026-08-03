const fs = require('fs');
let code = fs.readFileSync('src/components/MultiplayerView.tsx', 'utf8');

// Replace handleCreateRoom
code = code.replace(
`    const newPlayer: MultiplayerPlayer = {
      id: playerId,
      name: profile.name,
      score: 0,
      ready: true,
      isHost: true,
      classLevel: profile.classLevel,
      hasFinished: false
    };

    const newRoom: MultiplayerRoom = {
      code,
      hostId: playerId,
      status: "waiting",
      players: [newPlayer],
      subject: selectedSub,
      chapters: [selectedChapter],
      classLevel: profile.classLevel,
      questionCount
    };`,
`    const newPlayer: MultiplayerPlayer = {
      id: playerId,
      name: profile.name,
      score: 0,
      ready: false,
      isHost: true,
      classLevel: profile.classLevel,
      hasFinished: false,
      subject: subjects[0]?.id || "",
      chapter: chapterMap[subjects[0]?.id || ""]?.[0] || ""
    };

    const newRoom: MultiplayerRoom = {
      code,
      hostId: playerId,
      status: "waiting",
      players: [newPlayer],
      classLevel: profile.classLevel,
      questionCount
    };`
);

// Replace handleJoinRoom player
code = code.replace(
`           const newPlayer: MultiplayerPlayer = {
              id: playerId,
              name: profile.name,
              score: 0,
              ready: true,
              isHost: false,
              classLevel: profile.classLevel,
              hasFinished: false
           };`,
`           const newPlayer: MultiplayerPlayer = {
              id: playerId,
              name: profile.name,
              score: 0,
              ready: false,
              isHost: false,
              classLevel: profile.classLevel,
              hasFinished: false,
              subject: subjects[0]?.id || "",
              chapter: chapterMap[subjects[0]?.id || ""]?.[0] || ""
           };`
);

// Replace handleAutoMatch player
code = code.replace(
`          const newPlayer: MultiplayerPlayer = {
              id: playerId,
              name: profile.name,
              score: 0,
              ready: true,
              isHost: false,
              classLevel: profile.classLevel,
              hasFinished: false
          };`,
`          const newPlayer: MultiplayerPlayer = {
              id: playerId,
              name: profile.name,
              score: 0,
              ready: false,
              isHost: false,
              classLevel: profile.classLevel,
              hasFinished: false,
              subject: subjects[0]?.id || "",
              chapter: chapterMap[subjects[0]?.id || ""]?.[0] || ""
          };`
);

fs.writeFileSync('src/components/MultiplayerView.tsx', code);
