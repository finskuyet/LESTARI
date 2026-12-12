import React, { useState } from 'react';
import { CheckCircle2, Save } from 'lucide-react';
import { AdminLayout } from '../../layouts/AdminLayout';
import { useLestari } from '../../context/LestariContext';
import { formatRupiah } from '../../data/mockData';

export function DataReferensiMPASIPage() {
  const { mpasiIngredients, updateMpasiPrice } = useLestari();
  const [draftPrices, setDraftPrices] = useState(() => {
    const map = {};
    mpasiIngredients.forEach((i) => {
      map[i.id] = i.price;
    });
    return map;
  });
  const [savedToast, setSavedToast] = useState('');

  const handleSave = (id, name) => {
    updateMpasiPrice(id, draftPrices[id]);
    setSavedToast(`Harga bahan "${name}" diperbarui menjadi ${formatRupiah(draftPrices[id])} dan langsung tersinkron ke Kalkulator MPASI Ibu.`);
    setTimeout(() => setSavedToast(''), 4000);
  };

  return (
    <AdminLayout title="Data Referensi Harga MPASI Lokal">
      {savedToast && (
        <div className="bg-success-container border border-primary rounded-card p-lg flex items-center gap-sm text-on-success-container font-label text-label-lg">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{savedToast}</span>
        </div>
      )}

      <section className="bg-surface border border-border rounded-card overflow-hidden shadow-sm">
        <div className="px-xl py-lg border-b border-border">
          <h2 className="font-title text-title-lg text-text-primary">
            Daftar Harga Bahan Pangan Lokal (Pasar Kartasura)
          </h2>
          <p className="text-caption text-text-secondary">
            Perubahan harga di sini langsung memperbarui estimasi biaya pada Kalkulator MPASI Hemat di Dashboard Ibu.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-soft-mint border-b border-border">
              <tr>
                <th className="px-lg py-md font-label text-label-sm text-text-secondary">Bahan Pangan</th>
                <th className="px-lg py-md font-label text-label-sm text-text-secondary">Kategori</th>
                <th className="px-lg py-md font-label text-label-sm text-text-secondary">Satuan</th>
                <th className="px-lg py-md font-label text-label-sm text-text-secondary">Harga Referensi (Rp)</th>
                <th className="px-lg py-md font-label text-label-sm text-text-secondary">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {mpasiIngredients.map((item) => (
                <tr key={item.id} className="hover:bg-soft-mint">
                  <td className="px-lg py-md text-body-md font-semibold text-text-primary">{item.name}</td>
                  <td className="px-lg py-md text-body-md text-text-secondary">{item.category}</td>
                  <td className="px-lg py-md text-body-md text-text-secondary">{item.unit}</td>
                  <td className="px-lg py-md">
                    <input
                      type="number"
                      step="500"
                      min="500"
                      value={draftPrices[item.id] ?? item.price}
                      onChange={(e) =>
                        setDraftPrices((prev) => ({ ...prev, [item.id]: Number(e.target.value) }))
                      }
                      className="w-32 h-[38px] px-sm rounded border border-border text-body-md tabular-nums"
                    />
                  </td>
                  <td className="px-lg py-md">
                    <button
                      type="button"
                      onClick={() => handleSave(item.id, item.name)}
                      className="inline-flex items-center gap-xs h-[36px] px-md rounded bg-primary-dark text-on-primary-dark font-label text-label-sm hover:opacity-90"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Simpan</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </AdminLayout>
  );
}

