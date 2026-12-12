import React, { useMemo, useState } from 'react';
import { Info } from 'lucide-react';
import { IbuLayout } from '../../layouts/IbuLayout';
import { useLestari } from '../../context/LestariContext';
import { formatRupiah } from '../../data/mockData';

export function KalkulatorMPASIPage() {
  const { mpasiIngredients } = useLestari();

  const [ageGroup, setAgeGroup] = useState('12-23');
  const [budget, setBudget] = useState(15000);
  const [allergyNote, setAllergyNote] = useState('');
  const [selectedIds, setSelectedIds] = useState(() =>
    mpasiIngredients.filter((i) => i.defaultSelected).map((i) => i.id)
  );

  const toggleIngredient = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const priceMap = useMemo(() => {
    const map = {};
    mpasiIngredients.forEach((i) => {
      map[i.name] = i.price;
    });
    return map;
  }, [mpasiIngredients]);

  const recommendations = useMemo(() => {
    const selectedNames = new Set(
      mpasiIngredients.filter((i) => selectedIds.includes(i.id)).map((i) => i.name)
    );
    const allergy = allergyNote.trim().toLowerCase();

    const textureLabel =
      ageGroup === '6-8'
        ? 'Bubur Saring / Lumat'
        : ageGroup === '9-11'
        ? 'Tim Cincang Halus'
        : 'Menu Keluarga Cincang Lembut';

    const catalog = [
      {
        id: 'menu-1',
        title: `Nasi Tim Ikan Lele & Bayam (${textureLabel})`,
        requires: ['Ikan Lele'],
        allergens: ['ikan', 'lele'],
        cost: (priceMap['Ikan Lele'] || 4500) + (priceMap['Sayuran Hijau'] || 1500) + 1500,
        detail: `Ikan lele segar (${formatRupiah(priceMap['Ikan Lele'] || 4500)}), bayam lokal (${formatRupiah(
          priceMap['Sayuran Hijau'] || 1500
        )}), beras & minyak kelapa (Rp 1.500).`,
      },
      {
        id: 'menu-2',
        title: `Orak-Arik Telur & Tempe Kukus (${textureLabel})`,
        requires: ['Telur', 'Tempe'],
        allergens: ['telur', 'kedelai', 'tempe'],
        cost: (priceMap['Telur'] || 2500) + (priceMap['Tempe'] || 2000) + 1500,
        detail: `Telur ayam (${formatRupiah(priceMap['Telur'] || 2500)}), tempe kedelai (${formatRupiah(
          priceMap['Tempe'] || 2000
        )}), wortel parut (Rp 1.500).`,
      },
      {
        id: 'menu-3',
        title: `Bubur Gurih Hati Ayam & Sayur (${textureLabel})`,
        requires: ['Hati Ayam'],
        allergens: ['ayam', 'hati'],
        cost: (priceMap['Hati Ayam'] || 3000) + (priceMap['Sayuran Hijau'] || 1500) + 1500,
        detail: `Hati ayam (${formatRupiah(priceMap['Hati Ayam'] || 3000)}), sayuran hijau (${formatRupiah(
          priceMap['Sayuran Hijau'] || 1500
        )}), beras & santan encer (Rp 1.500).`,
      },
      {
        id: 'menu-4',
        title: `Tim Ikan Kembung & Tempe Lembut (${textureLabel})`,
        requires: ['Ikan Kembung'],
        allergens: ['ikan', 'kembung'],
        cost: (priceMap['Ikan Kembung'] || 5500) + (priceMap['Tempe'] || 2000) + 1500,
        detail: `Ikan kembung kaya omega-3 (${formatRupiah(
          priceMap['Ikan Kembung'] || 5500
        )}), tempe (${formatRupiah(priceMap['Tempe'] || 2000)}), beras & bumbu aromatik (Rp 1.500).`,
      },
    ];

    const safeMenus = catalog.filter((m) => {
      if (allergy && m.allergens.some((a) => allergy.includes(a))) return false;
      return m.requires.some((req) => selectedNames.has(req));
    });

    const source = safeMenus.length > 0 ? safeMenus : catalog.slice(0, 2);

    // Pilih 2-3 menu yang masih dalam batas anggaran harian
    const picked = [];
    let runningCost = 0;
    for (const m of source) {
      if (picked.length < 3 && (picked.length === 0 || runningCost + m.cost <= Number(budget || 15000))) {
        picked.push(m);
        runningCost += m.cost;
      }
    }
    return { items: picked, totalCost: runningCost };
  }, [mpasiIngredients, selectedIds, ageGroup, budget, allergyNote, priceMap]);

  return (
    <IbuLayout title="Kalkulator MPASI Hemat" showBack>
      {/* Input Form */}
      <section className="bg-surface border border-border rounded-card p-lg sm:p-xl shadow-sm flex flex-col gap-md">
        <h2 className="font-title text-title-lg text-text-primary">Rencanakan Menu Harian</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-md">
          <label className="flex flex-col gap-xs">
            <span className="font-label text-label-sm text-text-primary">Usia Anak</span>
            <select
              value={ageGroup}
              onChange={(e) => setAgeGroup(e.target.value)}
              className="h-[44px] px-md rounded border border-border text-body-md"
            >
              <option value="6-8">6–8 bulan</option>
              <option value="9-11">9–11 bulan</option>
              <option value="12-23">12–23 bulan</option>
            </select>
          </label>
          <label className="flex flex-col gap-xs">
            <span className="font-label text-label-sm text-text-primary">Anggaran / Hari (Rp)</span>
            <input
              type="number"
              step="1000"
              min="5000"
              value={budget}
              onChange={(e) => setBudget(Number(e.target.value))}
              className="h-[44px] px-md rounded border border-border text-body-md tabular-nums"
            />
          </label>
        </div>

        <label className="flex flex-col gap-xs">
          <span className="font-label text-label-sm text-text-primary">
            Alergi / Preferensi (Opsional)
          </span>
          <input
            type="text"
            value={allergyNote}
            onChange={(e) => setAllergyNote(e.target.value)}
            placeholder="Contoh: alergi telur atau tidak suka ikan"
            className="h-[44px] px-md rounded border border-border text-body-md"
          />
        </label>

        <div className="flex flex-col gap-xs">
          <span className="font-label text-label-sm text-text-primary">
            Bahan Pangan Lokal Tersedia (Pasar Kartasura)
          </span>
          <div className="flex flex-wrap gap-sm">
            {mpasiIngredients.map((ing) => {
              const selected = selectedIds.includes(ing.id);
              return (
                <button
                  key={ing.id}
                  type="button"
                  onClick={() => toggleIngredient(ing.id)}
                  className={`px-md py-xs rounded-full text-label-sm transition-colors ${
                    selected
                      ? 'bg-primary-dark text-on-primary-dark'
                      : 'bg-soft-mint border border-border text-text-primary hover:bg-primary-light'
                  }`}
                >
                  {ing.name} · {formatRupiah(ing.price)}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Menu Recommendations */}
      <section className="flex flex-col gap-md">
        <div className="flex items-center justify-between gap-sm">
          <h2 className="font-title text-title-lg text-text-primary">
            Rekomendasi Menu (Estimasi {formatRupiah(recommendations.totalCost)})
          </h2>
        </div>

        {recommendations.items.map((menu, idx) => (
          <article
            key={menu.id}
            className="bg-surface border border-border rounded-card p-xl shadow-sm flex flex-col gap-sm"
          >
            <div className="flex items-start justify-between gap-sm">
              <h3 className="font-label text-label-lg text-primary-dark">
                {idx + 1}. {menu.title}
              </h3>
              <span className="font-label text-label-sm text-text-primary tabular-nums shrink-0">
                {formatRupiah(menu.cost)}
              </span>
            </div>
            <p className="text-body-md text-text-secondary">{menu.detail}</p>
          </article>
        ))}

        <div className="bg-info-container border border-info rounded p-md flex items-start gap-sm text-on-info-container">
          <Info className="w-4 h-4 shrink-0 mt-xs" aria-hidden="true" />
          <p className="text-caption">
            Perkiraan harga mengikuti data pasar sekitar Kartasura yang dapat diperbarui oleh Administrator. Menu ini adalah referensi hemat; tetap ikuti panduan porsi dan gizi dari Bidan/Tenaga Kesehatan Posyandu.
          </p>
        </div>
      </section>
    </IbuLayout>
  );
}

