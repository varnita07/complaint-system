import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import Sidebar from '../components/Sidebar';

import {
  Building2,
  Users,
  Mail,
  ClipboardList,
  Pencil,
  Trash2,
  Plus,
  X,
  ArrowLeft,
  Search,
  CheckCircle2,
  Award
} from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

function DepartmentManagement() {
  const { t } = useTranslation();

  const [departments, setDepartments] = useState([]);
  const [name, setName] = useState('');
  const [head, setHead] = useState('');
  const [email, setEmail] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const getToken = () => localStorage.getItem('civiccare_token');

  // Fetch departments from backend
  const fetchDepartments = async () => {
    try {
      setLoading(true);
      setError('');

      const token = getToken();

      if (!token) {
        throw new Error(t('dmPleaseLogin'));
      }

      const response = await fetch(`${API_URL}/departments`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || t('dmUnableToFetch'));
      }

      setDepartments(
        data.departments || data.data?.departments || []
      );

    } catch (err) {
      setError(err.message || t('dmUnableToFetch'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  // Reset form
  const resetForm = () => {
    setName('');
    setHead('');
    setEmail('');
    setEditingId(null);
  };

  // Add or Update Department
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name.trim() || !head.trim() || !email.trim()) {
      alert(t('dmEnterValidFields'));
      return;
    }

    try {
      setSaving(true);

      const token = getToken();

      if (!token) {
        throw new Error(t('dmPleaseLogin'));
      }

      const url = editingId
        ? `${API_URL}/departments/${editingId}`
        : `${API_URL}/departments`;

      const response = await fetch(url, {
        method: editingId ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          name: name.trim(),
          head: head.trim(),
          email: email.trim()
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || t('dmDepartmentOperationFailed')
        );
      }

      alert(
        editingId
          ? t('dmDepartmentUpdated')
          : t('dmDepartmentAdded')
      );

      resetForm();
      await fetchDepartments();

    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  // Edit Department
  const handleEdit = (dept) => {
    setName(dept.name || '');
    setHead(dept.head || '');
    setEmail(dept.email || '');
    setEditingId(dept._id);

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  // Delete Department
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      t('dmConfirmDelete')
    );

    if (!confirmDelete) return;

    try {
      const token = getToken();

      if (!token) {
        throw new Error(t('dmPleaseLogin'));
      }

      const response = await fetch(`${API_URL}/departments/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || t('dmUnableToDelete'));
      }

      alert(t('dmDepartmentDeleted'));

      if (editingId === id) {
        resetForm();
      }

      await fetchDepartments();

    } catch (err) {
      alert(err.message);
    }
  };

  // Search Departments
  const filteredDepartments = departments.filter((dept) =>
    `${dept.name} ${dept.head || ''} ${dept.email || ''}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  // Total complaints
  const totalComplaints = departments.reduce(
    (total, dept) => total + (Number(dept.complaints) || 0),
    0
  );

  // Average performance score across departments with complaints
  const scoredDepartments = departments.filter(
    (dept) => typeof dept.performance?.score === 'number'
  );
  const averagePerformanceScore =
    scoredDepartments.length > 0
      ? Math.round(
          scoredDepartments.reduce(
            (sum, dept) => sum + dept.performance.score,
            0
          ) / scoredDepartments.length
        )
      : null;

  const getScoreBadgeStyle = (score) => {
    if (score === null || score === undefined) {
      return 'bg-gray-100 text-gray-600';
    }
    if (score >= 80) return 'bg-[#DDF0E2] text-[#34764B]';
    if (score >= 60) return 'bg-[#DCE8DF] text-[#355E4B]';
    if (score >= 40) return 'bg-[#FFF0D5] text-[#9A6B25]';
    return 'bg-[#F9E1DF] text-[#B34D45]';
  };

  return (
    <div className="min-h-screen bg-[#FFF3E6] md:flex">

      <Sidebar />

      <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">

      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
        >

          <div>

            <div className="mb-3 flex items-center gap-3">

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#C8D9D0]">
                <Building2 size={25} className="text-[#355E4B]" />
              </div>

              <span className="text-sm font-semibold text-[#355E4B]">
                {t('dmAdminPanel')}
              </span>

            </div>

            <h1 className="text-3xl font-bold text-[#513B32] md:text-4xl">
              {t('dmTitle')}
            </h1>

            <p className="mt-2 text-[#8A7569]">
              {t('dmDescription')}
            </p>

          </div>

          <Link
            to="/admin-dashboard"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#EADCCF] bg-white px-5 py-3 font-semibold text-[#513B32] transition hover:bg-[#F5D99B]"
          >
            <ArrowLeft size={18} />
            {t('dmBackDashboard')}
          </Link>

        </motion.div>

        {/* Statistics */}
        <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-3">

          {/* Total Departments */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-3xl border border-[#EADCCF] bg-[#FFFDF9] p-6 shadow-sm"
          >

            <div className="flex items-center justify-between">

              <div>

                <p className="font-medium text-[#8A7569]">
                  {t('dmTotalDepartments')}
                </p>

                <h2 className="mt-3 text-4xl font-bold text-[#355E4B]">
                  {departments.length}
                </h2>

                <p className="mt-2 text-sm text-[#8A7569]">
                  {t('dmRegisteredDepartments')}
                </p>

              </div>

              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#C8D9D0]">
                <Building2 size={28} className="text-[#355E4B]" />
              </div>

            </div>

          </motion.div>

          {/* Assigned Complaints */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="rounded-3xl border border-[#EADCCF] bg-[#FFFDF9] p-6 shadow-sm"
          >

            <div className="flex items-center justify-between">

              <div>

                <p className="font-medium text-[#8A7569]">
                  {t('dmAssignedComplaints')}
                </p>

                <h2 className="mt-3 text-4xl font-bold text-[#C47C62]">
                  {totalComplaints}
                </h2>

                <p className="mt-2 text-sm text-[#8A7569]">
                  {t('dmAcrossDepartments')}
                </p>

              </div>

              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F4B8A4]">
                <ClipboardList size={28} className="text-[#8E5543]" />
              </div>

            </div>

          </motion.div>

          {/* Average Performance Score */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="rounded-3xl border border-[#EADCCF] bg-[#FFFDF9] p-6 shadow-sm"
          >

            <div className="flex items-center justify-between">

              <div>

                <p className="font-medium text-[#8A7569]">
                  Avg Performance Score
                </p>

                <h2 className="mt-3 text-4xl font-bold text-[#355E4B]">
                  {averagePerformanceScore !== null ? `${averagePerformanceScore}%` : 'N/A'}
                </h2>

                <p className="mt-2 text-sm text-[#8A7569]">
                  Based on resolution rate &amp; speed
                </p>

              </div>

              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F5D99B]">
                <Award size={28} className="text-[#8A641E]" />
              </div>

            </div>

          </motion.div>

        </div>

        {/* Add / Edit Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-8 rounded-3xl border border-[#EADCCF] bg-[#FFFDF9] p-5 shadow-sm sm:p-7"
        >

          <div className="mb-6 flex items-center gap-3">

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F5D99B]">

              {editingId ? (
                <Pencil size={22} className="text-[#765C2F]" />
              ) : (
                <Plus size={23} className="text-[#765C2F]" />
              )}

            </div>

            <div>

              <h2 className="text-xl font-bold text-[#513B32]">
                {editingId
                  ? t('dmUpdateDepartment')
                  : t('dmAddNewDepartment')}
              </h2>

              <p className="text-sm text-[#9A8579]">
                {t('dmEnterInformation')}
              </p>

            </div>

          </div>

          <form onSubmit={handleSubmit}>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">

              {/* Department Name */}
              <div>

                <label className="mb-2 block text-sm font-semibold text-[#513B32]">
                  {t('dmDepartmentName')}
                </label>

                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t('dmEnterDepartmentName')}
                  required
                  className="w-full rounded-xl border border-[#EADCCF] bg-[#FFF9F3] px-4 py-3 outline-none transition focus:border-[#355E4B] focus:ring-2 focus:ring-[#C8D9D0]"
                />

              </div>

              {/* Department Head */}
              <div>

                <label className="mb-2 block text-sm font-semibold text-[#513B32]">
                  {t('dmDepartmentHead')}
                </label>

                <input
                  type="text"
                  value={head}
                  onChange={(e) => setHead(e.target.value)}
                  placeholder={t('dmEnterDepartmentHead')}
                  required
                  className="w-full rounded-xl border border-[#EADCCF] bg-[#FFF9F3] px-4 py-3 outline-none transition focus:border-[#355E4B] focus:ring-2 focus:ring-[#C8D9D0]"
                />

              </div>

              {/* Department Email */}
              <div>

                <label className="mb-2 block text-sm font-semibold text-[#513B32]">
                  {t('dmDepartmentEmail')}
                </label>

                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t('dmEnterDepartmentEmail')}
                  required
                  className="w-full rounded-xl border border-[#EADCCF] bg-[#FFF9F3] px-4 py-3 outline-none transition focus:border-[#355E4B] focus:ring-2 focus:ring-[#C8D9D0]"
                />

              </div>

            </div>

            {/* Form Buttons */}
            <div className="mt-6 flex flex-wrap gap-3">

              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#355E4B] px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-[#284B3A] disabled:opacity-60"
              >

                {saving ? (
                  t('dmPleaseWait')
                ) : editingId ? (
                  <>
                    <CheckCircle2 size={18} />
                    {t('dmUpdateDepartment')}
                  </>
                ) : (
                  <>
                    <Plus size={19} />
                    {t('dmAddDepartment')}
                  </>
                )}

              </button>

              {editingId && (

                <button
                  type="button"
                  onClick={resetForm}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#F4B8A4] px-6 py-3 font-semibold text-[#513B32] transition hover:bg-[#EBA58F]"
                >
                  <X size={18} />
                  {t('dmCancel')}
                </button>

              )}

            </div>

          </form>

        </motion.div>

        {/* Department List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="rounded-3xl border border-[#EADCCF] bg-[#FFFDF9] p-5 shadow-sm sm:p-7"
        >

          {/* List Header */}
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

            <div>

              <h2 className="text-xl font-bold text-[#513B32]">
                {t('dmAllDepartments')}
              </h2>

              <p className="mt-1 text-sm text-[#9A8579]">
                {t('dmViewManageDepartments')}
              </p>

            </div>

            {/* Search */}
            <div className="relative w-full sm:w-72">

              <Search
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9A8579]"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t('dmSearchDepartments')}
                className="w-full rounded-xl border border-[#EADCCF] bg-[#FFF9F3] py-3 pl-11 pr-4 outline-none focus:border-[#355E4B]"
              />

            </div>

          </div>

          {/* Loading / Error / Department List */}
          {loading ? (

            <div className="py-12 text-center text-[#765F52]">
              {t('dmLoading')}
            </div>

          ) : error ? (

            <div className="py-12 text-center">

              <p className="mb-4 text-red-600">
                {error}
              </p>

              <button
                onClick={fetchDepartments}
                className="rounded-xl bg-[#355E4B] px-5 py-2.5 text-white"
              >
                {t('dmTryAgain')}
              </button>

            </div>

          ) : (

            <>

              {/* Desktop Table */}
              <div className="hidden overflow-x-auto md:block">

                <table className="w-full text-left">

                  <thead>

                    <tr className="bg-[#F5EEE5] text-sm text-[#765F52]">

                      <th className="rounded-l-xl p-4">
                        {t('dmDepartment')}
                      </th>

                      <th className="p-4">
                        {t('dmHead')}
                      </th>

                      <th className="p-4">
                        {t('dmEmail')}
                      </th>

                      <th className="p-4">
                        {t('dmComplaints')}
                      </th>

                      <th className="p-4">
                        Performance Score
                      </th>

                      <th className="rounded-r-xl p-4">
                        {t('dmActions')}
                      </th>

                    </tr>

                  </thead>

                  <tbody>

                    {filteredDepartments.map((dept) => (

                      <tr
                        key={dept._id}
                        className="border-b border-[#F0E6DC] transition hover:bg-[#FFF9F3]"
                      >

                        <td className="p-4">

                          <div className="flex items-center gap-3">

                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C8D9D0]">
                              <Building2 size={20} className="text-[#355E4B]" />
                            </div>

                            <span className="font-semibold text-[#513B32]">
                              {dept.name}
                            </span>

                          </div>

                        </td>

                        <td className="p-4 text-[#765F52]">

                          <div className="flex items-center gap-2">
                            <Users size={16} />
                            {dept.head || t('dmNotAssigned')}
                          </div>

                        </td>

                        <td className="p-4 text-[#765F52]">

                          <div className="flex items-center gap-2">
                            <Mail size={16} />
                            {dept.email || t('dmNotAvailable')}
                          </div>

                        </td>

                        <td className="p-4">

                          <span className="inline-flex items-center rounded-full bg-[#DCE9E0] px-3 py-1.5 text-sm font-semibold text-[#355E4B]">
                            {dept.complaints || 0}
                          </span>

                        </td>

                        <td className="p-4">
                          {typeof dept.performance?.score === 'number' ? (
                            <div className="min-w-[140px]">
                              <div className="flex items-center gap-2">
                                <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-bold ${getScoreBadgeStyle(dept.performance.score)}`}>
                                  {dept.performance.score}% • {dept.performance.rating}
                                </span>
                              </div>
                              <p className="mt-1 text-xs text-[#8A7569]">
                                {dept.performance.resolvedCount}/{dept.performance.totalComplaints} resolved
                                {dept.performance.avgResolutionHours !== null
                                  ? ` • ~${dept.performance.avgResolutionHours}h avg`
                                  : ''}
                              </p>
                            </div>
                          ) : (
                            <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-semibold text-gray-500">
                              No complaints yet
                            </span>
                          )}
                        </td>

                        <td className="p-4">

                          <div className="flex items-center gap-2">

                            <button
                              onClick={() => handleEdit(dept)}
                              className="rounded-lg bg-[#B9C9D8] p-2 text-[#344E65] transition hover:bg-[#A8BDCF]"
                              title={t('dmEdit')}
                            >
                              <Pencil size={17} />
                            </button>

                            <button
                              onClick={() => handleDelete(dept._id)}
                              className="rounded-lg bg-[#F4B8A4] p-2 text-[#8E5543] transition hover:bg-[#EBA58F]"
                              title={t('dmDelete')}
                            >
                              <Trash2 size={17} />
                            </button>

                          </div>

                        </td>

                      </tr>

                    ))}

                  </tbody>

                </table>

              </div>

              {/* Mobile Cards */}
              <div className="space-y-4 md:hidden">

                {filteredDepartments.map((dept) => (

                  <div
                    key={dept._id}
                    className="rounded-2xl border border-[#EADCCF] bg-[#FFF9F3] p-4"
                  >

                    <div className="mb-4 flex items-center gap-3">

                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#C8D9D0]">
                        <Building2 size={21} className="text-[#355E4B]" />
                      </div>

                      <div>

                        <h3 className="font-bold text-[#513B32]">
                          {dept.name}
                        </h3>

                        <p className="text-xs text-[#9A8579]">
                          {t('dmDepartment')}
                        </p>

                      </div>

                    </div>

                    <div className="space-y-3 text-sm text-[#765F52]">

                      <p className="flex items-center gap-2">
                        <Users size={16} />
                        {dept.head || t('dmNotAssigned')}
                      </p>

                      <p className="flex items-center gap-2 break-all">
                        <Mail size={16} />
                        {dept.email || t('dmNotAvailable')}
                      </p>

                      <p className="flex items-center justify-between">

                        {t('dmAssignedComplaints')}

                        <span className="rounded-full bg-[#DCE9E0] px-3 py-1 font-semibold text-[#355E4B]">
                          {dept.complaints || 0}
                        </span>

                      </p>

                      <p className="flex items-center justify-between">
                        <span>Performance Score</span>
                        {typeof dept.performance?.score === 'number' ? (
                          <span className={`rounded-full px-3 py-1 text-xs font-bold ${getScoreBadgeStyle(dept.performance.score)}`}>
                            {dept.performance.score}% ({dept.performance.rating})
                          </span>
                        ) : (
                          <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-500">
                            No Data
                          </span>
                        )}
                      </p>

                    </div>

                    {/* Mobile Actions */}
                    <div className="mt-4 flex gap-3 border-t border-[#EADCCF] pt-4">

                      <button
                        onClick={() => handleEdit(dept)}
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#B9C9D8] py-2.5 font-semibold text-[#344E65]"
                      >
                        <Pencil size={16} />
                        {t('dmEdit')}
                      </button>

                      <button
                        onClick={() => handleDelete(dept._id)}
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#F4B8A4] py-2.5 font-semibold text-[#8E5543]"
                      >
                        <Trash2 size={16} />
                        {t('dmDelete')}
                      </button>

                    </div>

                  </div>

                ))}

              </div>

              {/* No Departments */}
              {filteredDepartments.length === 0 && (

                <div className="py-12 text-center">

                  <Building2
                    size={42}
                    className="mx-auto mb-3 text-[#B9A99B]"
                  />

                  <h3 className="text-lg font-bold text-[#513B32]">
                    {t('dmNoDepartments')}
                  </h3>

                  <p className="mt-2 text-sm text-[#9A8579]">
                    {t('dmSearchAnotherDepartment')}
                  </p>

                </div>

              )}

            </>

          )}

        </motion.div>

        {/* Footer */}
        <div className="py-7 text-center text-sm text-[#9A8579]">
          CivicCare Department Management • {t('dmFooter')} 💚
        </div>

      </div>

      </main>

    </div>
  );
}

export default DepartmentManagement;