const fs = require('fs');
let code = fs.readFileSync('src/components/MultiplayerView.tsx', 'utf8');

const waitingHeaderOld = `          <p className="text-sm text-[#91ab9d] mt-4">Share this code with your friends to let them join!</p>
          <div className="flex items-center justify-center gap-2 mt-2 text-xs font-bold text-amber-400">
             <span>Subject: {subjects.find(s=>s.id === room.subject)?.name}</span>
             <span>·</span>
             <span>Chapter: {room.chapters[0]}</span>
          </div>
        </div>`;

const waitingHeaderNew = `          <p className="text-sm text-[#91ab9d] mt-4">Share this code with your friends to let them join!</p>
          <div className="flex items-center justify-center gap-2 mt-2 text-xs font-bold text-amber-400">
             <span>Questions: {room.questionCount}</span>
          </div>
        </div>`;
code = code.replace(waitingHeaderOld, waitingHeaderNew);

const playerListOld = `              <div key={p.id} className="flex items-center justify-between bg-white/5 rounded-xl p-3">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 bg-blue-500/20 text-blue-400 rounded-lg flex items-center justify-center font-bold">
                    {p.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-white font-bold text-sm">{p.name}</span>
                  {p.id === room.hostId && (
                     <span className="text-[10px] bg-amber-400/20 text-amber-400 px-2 py-0.5 rounded uppercase font-black tracking-wider">Host</span>
                  )}
                </div>
                <span className="text-xs text-[#91ab9d]">Class {p.classLevel || "N/A"}</span>
              </div>`;

const playerListNew = `              <div key={p.id} className="flex items-center justify-between bg-white/5 rounded-xl p-3">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 bg-blue-500/20 text-blue-400 rounded-lg flex items-center justify-center font-bold">
                    {p.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex flex-col text-left">
                    <div className="flex items-center gap-2">
                      <span className="text-white font-bold text-sm">{p.name}</span>
                      {p.id === room.hostId && (
                         <span className="text-[10px] bg-amber-400/20 text-amber-400 px-2 py-0.5 rounded uppercase font-black tracking-wider">Host</span>
                      )}
                    </div>
                    {p.subject && <span className="text-[10px] text-[#91ab9d]">{subjects.find(s=>s.id === p.subject)?.name} - {p.chapter}</span>}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-[#91ab9d]">Class {p.classLevel || "N/A"}</span>
                  {p.ready ? (
                    <span className="text-xs font-bold text-emerald-400 uppercase">Ready</span>
                  ) : (
                    <span className="text-xs font-bold text-[#91ab9d] uppercase">Selecting</span>
                  )}
                </div>
              </div>`;
code = code.replace(playerListOld, playerListNew);

fs.writeFileSync('src/components/MultiplayerView.tsx', code);
