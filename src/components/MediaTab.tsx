import React, { useState } from 'react';
import { Image as ImageIcon, Plus, Trash2, Upload } from 'lucide-react';
import { BulletinData, BulletinImageItem, ImageFitMode } from '../types/bulletin';

interface MediaTabProps {
  data: BulletinData;
  onChange: <K extends keyof BulletinData>(key: K, value: BulletinData[K]) => void;
}

const SAMPLE_IMAGE_PRESETS = [
  { name: 'Ilustrasi Masjid & Kubah', url: 'https://images.unsplash.com/photo-1564769625615-f50b0554101e?auto=format&fit=crop&w=800&q=80' },
  { name: 'Al-Qur’an & Tasbih', url: 'https://images.unsplash.com/photo-1609599006353-e629aaabfeae?auto=format&fit=crop&w=800&q=80' },
  { name: 'Sedekah & Kepedulian', url: 'https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?auto=format&fit=crop&w=800&q=80' },
  { name: 'Cahaya Fajar / Subuh', url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80' },
];

const SAMPLE_BG_PRESETS = [
  { name: 'Pola Motif Islami', url: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1200&q=80' },
  { name: 'Tekstur Kertas Bertekstur', url: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=1200&q=80' },
  { name: 'Nuansa Kayu Lembut', url: 'https://images.unsplash.com/photo-1546484396-fb3fc6f95f98?auto=format&fit=crop&w=1200&q=80' },
];

export const MediaTab: React.FC<MediaTabProps> = ({ data, onChange }) => {
  const [customBgInput, setCustomBgInput] = useState('');
  const [newImgUrl, setNewImgUrl] = useState('');
  const [newImgCaption, setNewImgCaption] = useState('');

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, target: 'bg' | 'newImage') => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      if (!result) return;

      if (target === 'bg') {
        onChange('bgEnabled', true);
        onChange('bgType', 'image');
        onChange('bgImageUrl', result);
      } else {
        const newItem: BulletinImageItem = {
          id: `img-${Date.now()}`,
          url: result,
          caption: file.name.replace(/\.[^/.]+$/, ''),
          widthPercent: 100,
          alignment: 'center',
          aspectRatio: '16:9',
        };
        onChange('images', [...data.images, newItem]);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddIllustration = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newImgUrl.trim()) return;

    const newItem: BulletinImageItem = {
      id: `img-${Date.now()}`,
      url: newImgUrl.trim(),
      caption: newImgCaption.trim() || 'Ilustrasi Buletin',
      widthPercent: 100,
      alignment: 'center',
      aspectRatio: '16:9',
    };

    onChange('images', [...data.images, newItem]);
    setNewImgUrl('');
    setNewImgCaption('');
  };

  const handleUpdateImage = (id: string, updates: Partial<BulletinImageItem>) => {
    const updated = data.images.map((img) => (img.id === id ? { ...img, ...updates } : img));
    onChange('images', updated);
  };

  const handleRemoveImage = (id: string) => {
    onChange('images', data.images.filter((img) => img.id !== id));
  };

  return (
    <div className="space-y-6">
      {/* Pengaturan Latar Belakang (Background) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Latar Belakang Buletin (Background)</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Atur warna atau gambar latar belakang pada halaman cetak.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={data.bgEnabled}
            onClick={() => onChange('bgEnabled', !data.bgEnabled)}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors ${
              data.bgEnabled
                ? 'border-emerald-700 bg-emerald-700'
                : 'border-slate-300 bg-slate-200'
            }`}
          >
            <span className="sr-only">Aktifkan Background</span>
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                data.bgEnabled ? 'translate-x-5.5' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {data.bgEnabled && (
          <div className="space-y-3.5 rounded-lg border border-slate-200 bg-slate-50/70 p-4">
            {/* Tipe Background */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onChange('bgType', 'color')}
                className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  data.bgType === 'color'
                    ? 'border-emerald-700 bg-emerald-50 text-emerald-900'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                Warna Solid / Kertas
              </button>
              <button
                type="button"
                onClick={() => onChange('bgType', 'image')}
                className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  data.bgType === 'image'
                    ? 'border-emerald-700 bg-emerald-50 text-emerald-900'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                Gambar / Tekstur Latar
              </button>
            </div>

            {data.bgType === 'color' ? (
              <div>
                <label htmlFor="bgColorPicker" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Warna Latar Belakang
                </label>
                <div className="flex items-center gap-3">
                  <input
                    id="bgColorPicker"
                    type="color"
                    value={data.bgColor}
                    onChange={(e) => onChange('bgColor', e.target.value)}
                    className="h-9 w-12 cursor-pointer rounded border border-slate-200 bg-white p-1"
                  />
                  <input
                    type="text"
                    value={data.bgColor}
                    onChange={(e) => onChange('bgColor', e.target.value)}
                    className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-900 tabular-nums"
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div>
                  <label htmlFor="bgImgUrl" className="block text-xs font-medium text-slate-700 mb-1.5">
                    URL Gambar Latar / Tekstur
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="bgImgUrl"
                      type="url"
                      value={data.bgImageUrl}
                      onChange={(e) => onChange('bgImageUrl', e.target.value)}
                      placeholder="https://contoh.com/gambar.jpg"
                      className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none focus:ring-1 focus:ring-emerald-700"
                    />
                    <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap">
                      <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Unggah File</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleFileUpload(e, 'bg')}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                {/* Preset Gambar Background */}
                <div>
                  <span className="block text-[11px] font-medium text-slate-600 mb-1.5">
                    Pilih Cepat Latar Belakang:
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {SAMPLE_BG_PRESETS.map((preset) => (
                      <button
                        key={preset.name}
                        type="button"
                        onClick={() => onChange('bgImageUrl', preset.url)}
                        className="truncate rounded-md border border-slate-200 bg-white px-2 py-1.5 text-left text-[11px] font-medium text-slate-700 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-900 cursor-pointer"
                      >
                        {preset.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div>
                    <label htmlFor="bgOpacityRange" className="block text-xs font-medium text-slate-700 mb-1">
                      Transparansi ({Math.round(data.bgOpacity * 100)}%)
                    </label>
                    <input
                      id="bgOpacityRange"
                      type="range"
                      min={0.03}
                      max={0.5}
                      step={0.01}
                      value={data.bgOpacity}
                      onChange={(e) => onChange('bgOpacity', Number(e.target.value))}
                      className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-emerald-700"
                    />
                  </div>

                  <div>
                    <label htmlFor="bgFitSelect" className="block text-xs font-medium text-slate-700 mb-1">
                      Mode Tampilan
                    </label>
                    <select
                      id="bgFitSelect"
                      value={data.bgFit}
                      onChange={(e) => onChange('bgFit', e.target.value as ImageFitMode)}
                      className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-900 focus:border-emerald-700 focus:outline-none"
                    >
                      <option value="cover">Penuhi Halaman (Cover)</option>
                      <option value="contain">Proporsional (Contain)</option>
                      <option value="tile">Pola Ubin (Tile)</option>
                    </select>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      <hr className="border-slate-200" />

      {/* Koleksi Gambar / Ilustrasi Buletin */}
      <section className="space-y-4">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Sisipkan Gambar / Ilustrasi</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Tambahkan foto kegiatan, logo lembaga, atau ilustrasi di dalam halaman buletin.
          </p>
        </div>

        {/* Form Tambah Gambar */}
        <form onSubmit={handleAddIllustration} className="space-y-3 rounded-lg border border-slate-200 bg-slate-50/70 p-4">
          <span className="block text-xs font-semibold text-slate-800">Tambah Gambar Baru</span>
          <div>
            <label htmlFor="newImgUrlInput" className="block text-xs font-medium text-slate-700 mb-1">
              URL Gambar atau Unggah Berkas
            </label>
            <div className="flex gap-2">
              <input
                id="newImgUrlInput"
                type="url"
                value={newImgUrl}
                onChange={(e) => setNewImgUrl(e.target.value)}
                placeholder="https://contoh.com/foto.jpg"
                className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none"
              />
              <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap">
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Unggah</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileUpload(e, 'newImage')}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div>
            <label htmlFor="newImgCaptionInput" className="block text-xs font-medium text-slate-700 mb-1">
              Keterangan / Caption Gambar (Opsional)
            </label>
            <input
              id="newImgCaptionInput"
              type="text"
              value={newImgCaption}
              onChange={(e) => setNewImgCaption(e.target.value)}
              placeholder="Contoh: Suasana salat subuh berjamaah"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none"
            />
          </div>

          <div>
            <span className="block text-[11px] font-medium text-slate-600 mb-1.5">
              Pilih Cepat Ilustrasi Islami:
            </span>
            <div className="grid grid-cols-2 gap-2">
              {SAMPLE_IMAGE_PRESETS.map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => {
                    const newItem: BulletinImageItem = {
                      id: `img-${Date.now()}`,
                      url: preset.url,
                      caption: preset.name,
                      widthPercent: 100,
                      alignment: 'center',
                      aspectRatio: '16:9',
                    };
                    onChange('images', [...data.images, newItem]);
                  }}
                  className="truncate rounded-md border border-slate-200 bg-white px-2 py-1.5 text-left text-[11px] font-medium text-slate-700 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-900 cursor-pointer"
                >
                  {preset.name}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={!newImgUrl.trim()}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-800 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-900 disabled:opacity-50 cursor-pointer"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Masukkan ke Buletin</span>
          </button>
        </form>

        {/* Daftar Gambar yang Disisipkan */}
        <div className="space-y-3">
          <span className="block text-xs font-semibold text-slate-800">
            Daftar Gambar Aktif ({data.images.length})
          </span>

          {data.images.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500">
              <ImageIcon className="mx-auto h-8 w-8 text-slate-300 mb-1" aria-hidden="true" />
              <span>Belum ada gambar yang disisipkan. Tambahkan gambar melalui form di atas.</span>
            </div>
          ) : (
            data.images.map((img, index) => (
              <div
                key={img.id}
                className="space-y-2.5 rounded-lg border border-slate-200 bg-white p-3.5 shadow-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-800">
                    Gambar #{index + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(img.id)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:text-rose-800 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Hapus</span>
                  </button>
                </div>

                <div className="flex gap-3">
                  <img
                    src={img.url}
                    alt={img.caption}
                    className="h-16 w-20 shrink-0 rounded-md border border-slate-200 object-cover bg-slate-100"
                  />
                  <div className="flex-1 space-y-2">
                    <input
                      type="text"
                      aria-label="Keterangan gambar"
                      value={img.caption}
                      onChange={(e) => handleUpdateImage(img.id, { caption: e.target.value })}
                      placeholder="Keterangan gambar..."
                      className="w-full rounded-md border border-slate-200 px-2.5 py-1 text-xs text-slate-900 focus:border-emerald-700 focus:outline-none"
                    />

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] text-slate-500 mb-0.5">Lebar Halaman</label>
                        <select
                          value={img.widthPercent}
                          onChange={(e) =>
                            handleUpdateImage(img.id, { widthPercent: Number(e.target.value) })
                          }
                          className="w-full rounded-md border border-slate-200 px-2 py-1 text-[11px] text-slate-900 focus:outline-none"
                        >
                          <option value={100}>Penuh (100%)</option>
                          <option value={75}>Sedang (75%)</option>
                          <option value={50}>Kecil (50%)</option>
                          <option value={33}>Mini (33%)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] text-slate-500 mb-0.5">Rasio Aspek</label>
                        <select
                          value={img.aspectRatio}
                          onChange={(e) =>
                            handleUpdateImage(img.id, {
                              aspectRatio: e.target.value as BulletinImageItem['aspectRatio'],
                            })
                          }
                          className="w-full rounded-md border border-slate-200 px-2 py-1 text-[11px] text-slate-900 focus:outline-none"
                        >
                          <option value="16:9">16:9 Lanskap</option>
                          <option value="4:3">4:3 Standar</option>
                          <option value="1:1">1:1 Persegi</option>
                          <option value="3:4">3:4 Potret</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
};
