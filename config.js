/* PARLYTA — configurazione centrale.
   Soglie, punteggi e interruttori di ogni blocco: si cambiano qui, senza toccare il motore.
   Gli interruttori `flags` spengono un blocco intero se dopo il lancio emerge un problema. */
window.PARLYTA_CFG = {
  flags: {
    xp: true,          // punti esperienza e livelli di piccantezza
    medals: true,      // medaglie (catalogo in progress.js)
    advStats: true,    // schede Statistiche (media, ultimi giorni, settimana/mese)
    eggs: true,        // reazioni extra del peperoncino (clic ripetuti, inattivita', notte)
    accentHalf: true   // vocale senza accento dove la soluzione ha l'accento: tessera e tasto mezzi colori
  },
  tz: 'Europe/Rome',   // il giorno di gioco cambia a mezzanotte di questo fuso, ovunque sia il dispositivo

  /* XP: vittoria giornaliera = dailyWin + dailyBonus x (6 - tentativi); infinita contata al giorno con tetto (la parola del giorno resta il motore).
     Progressione volutamente lenta: il rango massimo richiede anni (vedi scripts/sim_xp.js). Oltre l'ultimo livello si guadagnano stelle senza fine. */
  xp: { dailyWin: 20, dailyBonus: 4, dailyLoss: 8, infWin: 3, infBonus: 1, infLoss: 0, infDailyCap: 12 },

  /* livelli di piccantezza (XP cumulativi) */
  levels: [
    { id: 'peperone',  name: 'Peperone',        xp: 0,     color: '#9aa3b2' },
    { id: 'jalapeno',  name: 'Jalapeño',        xp: 500,   color: '#3fb950' },
    { id: 'cayenna',   name: 'Cayenna',         xp: 2000,  color: '#f2c200' },
    { id: 'habanero',  name: 'Habanero',        xp: 6000,  color: '#ff8a1f' },
    { id: 'scorpion',  name: 'Scorpion',        xp: 15000, color: '#f0382f' },
    { id: 'reaper',    name: 'Carolina Reaper', xp: 32000, color: '#a3122a' },
    { id: 'inferno',   name: 'Inferno',         xp: 60000, color: '#8b3dff' }
  ],
  stars: { every: 10000 },   // dopo l'ultimo livello: una stella ogni tot XP, senza limite

  /* soglie delle medaglie: di norma nel catalogo (progress.js); qui si puo' sovrascrivere una soglia per ID, es. { ARSONIST: 5 } */
  medals: {},

  /* media con penalita' (settimana/mese): vittoria = tentativi, sconfitta X/6 = loss, giorno mancato X/X = missed */
  avg: { loss: 7, missed: 10 },

  /* reazioni del peperoncino */
  eggs: { clicks: 10, clickWindowMs: 8000, cooldownMs: 60000, idleMs: 180000, nightFrom: 0, nightTo: 5, wallChance: 0.02, wordQuips: true }
};
