import React, { useEffect, useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { customerService } from '../../services/customerService';

export const ProfilePage: React.FC = () => {
  const { refreshUser } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [gender, setGender] = useState<'Laki-laki' | 'Perempuan' | 'Lainnya'>('Perempuan');
  const [birthDate, setBirthDate] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [profileMsg, setProfileMsg] = useState('');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passMsg, setPassMsg] = useState('');

  useEffect(() => {
    customerService.getProfile().then((u) => {
      setName(u.name || '');
      setEmail(u.email || '');
      setPhone(u.phone || '');
      setGender((u.gender as 'Laki-laki' | 'Perempuan' | 'Lainnya') || 'Perempuan');
      setBirthDate(u.birth_date ? String(u.birth_date).slice(0, 10) : '');
      setAvatarUrl(u.avatar_url || '');
    });
  }, []);

  const handleUploadAvatar = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const uploaded = await customerService.uploadImage(file);
    setAvatarUrl(uploaded.relativeUrl);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg('');
    await customerService.updateProfile({
      name,
      phone,
      gender,
      birth_date: birthDate || null,
      avatar_url: avatarUrl || null,
    });
    await refreshUser();
    setProfileMsg('Profil berhasil diperbarui');
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassMsg('');
    try {
      await customerService.changePassword({
        currentPassword,
        newPassword,
        confirmPassword,
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPassMsg('Password berhasil diubah');
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      setPassMsg(axiosErr.response?.data?.message || 'Gagal mengganti password');
    }
  };

  return (
    <div className="space-y-8">
      <h1 className="font-editorial text-2xl font-bold text-[#171717]">Profil &amp; Keamanan</h1>

      <form
        onSubmit={handleSaveProfile}
        className="rounded-2xl border border-[#E8DFD3] bg-[#FFFFFF] p-6 space-y-5"
      >
        <h2 className="text-base font-bold text-[#171717]">Informasi Pribadi</h2>

        <div className="flex items-center gap-4">
          <img
            src={
              avatarUrl ||
              'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'
            }
            alt="Avatar"
            className="h-16 w-16 rounded-full object-cover border border-[#E8DFD3]"
          />
          <div>
            <label className="cursor-pointer rounded-full border border-[#E8DFD3] px-4 py-2 text-xs font-semibold text-[#171717] hover:bg-[#F8F5F0]">
              Unggah Foto Profil
              <input type="file" accept="image/*" onChange={handleUploadAvatar} className="hidden" />
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-semibold text-[#777777]">Nama Lengkap</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#E8DFD3] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#777777]">Email</label>
            <input
              type="email"
              disabled
              value={email}
              className="mt-1 w-full rounded-xl border border-[#E8DFD3] bg-[#F8F5F0] px-3.5 py-2.5 text-sm text-[#777777]"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#777777]">Nomor Telepon</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#E8DFD3] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#777777]">Jenis Kelamin</label>
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value as 'Laki-laki' | 'Perempuan' | 'Lainnya')}
              className="mt-1 w-full rounded-xl border border-[#E8DFD3] px-3.5 py-2.5 text-sm"
            >
              <option value="Laki-laki">Laki-laki</option>
              <option value="Perempuan">Perempuan</option>
              <option value="Lainnya">Lainnya</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-[#777777]">Tanggal Lahir</label>
            <input
              type="date"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#E8DFD3] px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        {profileMsg && <p className="text-xs font-medium text-emerald-700">{profileMsg}</p>}

        <button
          type="submit"
          className="rounded-full bg-[#171717] px-6 py-2.5 text-sm font-semibold text-[#FFFFFF]"
        >
          Simpan Profil
        </button>
      </form>

      <form
        onSubmit={handleChangePassword}
        className="rounded-2xl border border-[#E8DFD3] bg-[#FFFFFF] p-6 space-y-4"
      >
        <h2 className="text-base font-bold text-[#171717]">Ganti Password</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <input
            type="password"
            required
            placeholder="Password Saat Ini"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="rounded-xl border border-[#E8DFD3] px-3.5 py-2.5 text-sm"
          />
          <input
            type="password"
            required
            minLength={6}
            placeholder="Password Baru"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="rounded-xl border border-[#E8DFD3] px-3.5 py-2.5 text-sm"
          />
          <input
            type="password"
            required
            placeholder="Konfirmasi Password Baru"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="rounded-xl border border-[#E8DFD3] px-3.5 py-2.5 text-sm"
          />
        </div>
        {passMsg && <p className="text-xs font-medium text-[#171717]">{passMsg}</p>}
        <button
          type="submit"
          className="rounded-full border border-[#171717] px-6 py-2.5 text-sm font-semibold text-[#171717] hover:bg-[#F8F5F0]"
        >
          Perbarui Password
        </button>
      </form>
    </div>
  );
};
