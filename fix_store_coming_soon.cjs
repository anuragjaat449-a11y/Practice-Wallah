const fs = require('fs');
let content = fs.readFileSync('src/components/StoreView.tsx', 'utf-8');

const target = `{/* Store Items Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">`;
      
const replacement = `{/* Store Items Grid */}
      <div className="flex flex-col items-center justify-center p-16 border border-dashed border-white/10 rounded-3xl bg-slate-900/20 text-center">
        <div className="h-16 w-16 bg-amber-400/10 rounded-full flex items-center justify-center mb-4 border border-amber-400/20">
          <Sparkles className="h-8 w-8 text-amber-400" />
        </div>
        <h3 className="text-2xl font-black text-white font-display mb-2">Coming Soon!</h3>
        <p className="text-[#91ab9d] max-w-sm text-sm leading-relaxed">
          The Haggu Coin store is currently being restocked with amazing new features and rewards. Keep collecting coins and check back soon!
        </p>
      </div>

      {/* Hidden items */ }
      <div className="hidden">`;

content = content.replace(target, replacement);

const endTarget = `      </div>
    </div>
  );
};`;
const endReplacement = `      </div>
      </div>
    </div>
  );
};`;

content = content.replace(endTarget, endReplacement);

fs.writeFileSync('src/components/StoreView.tsx', content);
