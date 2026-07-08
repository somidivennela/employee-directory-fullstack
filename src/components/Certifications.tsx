import { useEffect, useState } from "react";
import type { Certification, Employee } from "../types";
import {
  getCertifications,
  createCertification,
  deleteCertification,
} from "../api/certificationApi";
import { getEmployees } from "../api/employeeApi";

export default function Certifications() {
  const [certifications, setCertifications] = useState<Certification[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState<Partial<Certification>>({
    employeeId: "",
    certificationName: "",
    issuingOrganization: "",
    issueDate: "",
    expiryDate: "",
    credentialId: "",
    credentialUrl: "",
  });

  const loadData = async () => {
    try {
      const [certificationsData, employeesData] = await Promise.all([
        getCertifications(),
        getEmployees(),
      ]);
      setCertifications(certificationsData);
      setEmployees(employeesData);
    } catch (error) {
      console.error("Failed to load certifications or employees:", error);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const newCert: Certification = {
      id: Date.now().toString(),
      employeeId: formData.employeeId || "",
      certificationName: formData.certificationName || "",
      issuingOrganization: formData.issuingOrganization || "",
      issueDate: formData.issueDate || "",
      expiryDate: formData.expiryDate,
      credentialId: formData.credentialId,
      credentialUrl: formData.credentialUrl,
    };

    try {
      await createCertification(newCert);
      await loadData();
      setShowForm(false);
      setFormData({
        employeeId: "",
        certificationName: "",
        issuingOrganization: "",
        issueDate: "",
        expiryDate: "",
        credentialId: "",
        credentialUrl: "",
      });
    } catch (error) {
      console.error("Failed to create certification:", error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this certification?")) {
      return;
    }

    try {
      await deleteCertification(id);
      await loadData();
    } catch (error) {
      console.error("Failed to delete certification:", error);
    }
  };

  const getEmployeeName = (employeeId: string) => {
    const employee = employees.find((e) => e.id === employeeId);
    return employee ? employee.name : "Unknown";
  };

  const isExpired = (expiryDate?: string) => {
    if (!expiryDate) return false;
    return new Date(expiryDate) < new Date();
  };

  const isExpiringSoon = (expiryDate?: string) => {
    if (!expiryDate) return false;
    const expiry = new Date(expiryDate);
    const now = new Date();
    const threeMonthsFromNow = new Date();
    threeMonthsFromNow.setMonth(threeMonthsFromNow.getMonth() + 3);
    return expiry > now && expiry <= threeMonthsFromNow;
  };

  const activeCerts = certifications.filter((c) => !isExpired(c.expiryDate));
  const expiredCerts = certifications.filter((c) => isExpired(c.expiryDate));
  const expiringSoon = certifications.filter((c) =>
    isExpiringSoon(c.expiryDate),
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">
            Certifications
          </h2>
          <p className="text-sm sm:text-base text-gray-600 mt-1">
            {certifications.length} total certifications
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="w-full sm:w-auto px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors duration-200 font-medium"
        >
          {showForm ? "✕ Cancel" : "➕ Add Certification"}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
          <div className="text-sm text-gray-600 mb-1">Active</div>
          <div className="text-3xl font-bold text-green-600">
            {activeCerts.length}
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
          <div className="text-sm text-gray-600 mb-1">Expiring Soon</div>
          <div className="text-3xl font-bold text-yellow-600">
            {expiringSoon.length}
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
          <div className="text-sm text-gray-600 mb-1">Expired</div>
          <div className="text-3xl font-bold text-red-600">
            {expiredCerts.length}
          </div>
        </div>
      </div>

      {showForm && (
        <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
          <h3 className="text-xl font-bold text-gray-900 mb-4">
            Add New Certification
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Employee *
                </label>
                <select
                  required
                  value={formData.employeeId}
                  onChange={(e) =>
                    setFormData({ ...formData, employeeId: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  <option value="">Select Employee</option>
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Certification Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.certificationName}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      certificationName: e.target.value,
                    })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Issuing Organization *
                </label>
                <input
                  type="text"
                  required
                  value={formData.issuingOrganization}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      issuingOrganization: e.target.value,
                    })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Issue Date *
                </label>
                <input
                  type="date"
                  required
                  value={formData.issueDate}
                  onChange={(e) =>
                    setFormData({ ...formData, issueDate: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Expiry Date
                </label>
                <input
                  type="date"
                  value={formData.expiryDate}
                  onChange={(e) =>
                    setFormData({ ...formData, expiryDate: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Credential ID
                </label>
                <input
                  type="text"
                  value={formData.credentialId}
                  onChange={(e) =>
                    setFormData({ ...formData, credentialId: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Credential URL
                </label>
                <input
                  type="url"
                  value={formData.credentialUrl}
                  onChange={(e) =>
                    setFormData({ ...formData, credentialUrl: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full sm:w-auto px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors duration-200 font-medium"
            >
              Add Certification
            </button>
          </form>
        </div>
      )}

      <div className="space-y-4">
        {certifications.map((cert) => {
          const expired = isExpired(cert.expiryDate);
          const expiring = isExpiringSoon(cert.expiryDate);

          return (
            <div
              key={cert.id}
              className={`bg-white p-6 rounded-lg shadow-md border-2 hover:shadow-lg transition-shadow duration-200 ${
                expired
                  ? "border-red-300"
                  : expiring
                  ? "border-yellow-300"
                  : "border-gray-200"
              }`}
            >
              <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-bold text-lg text-gray-900">
                      {cert.certificationName}
                    </h3>
                    {expired && (
                      <span className="px-3 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                        Expired
                      </span>
                    )}
                    {expiring && !expired && (
                      <span className="px-3 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                        Expiring Soon
                      </span>
                    )}
                    {!expired && !expiring && (
                      <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        Active
                      </span>
                    )}
                  </div>
                  <div className="space-y-2 text-sm">
                    <p className="text-gray-600">
                      <span className="font-medium">Employee:</span>{" "}
                      {getEmployeeName(cert.employeeId)}
                    </p>
                    <p className="text-gray-600">
                      <span className="font-medium">Issuing Organization:</span>{" "}
                      {cert.issuingOrganization}
                    </p>
                    <p className="text-gray-600">
                      <span className="font-medium">Issue Date:</span>{" "}
                      {new Date(cert.issueDate).toLocaleDateString()}
                    </p>
                    {cert.expiryDate && (
                      <p className="text-gray-600">
                        <span className="font-medium">Expiry Date:</span>{" "}
                        {new Date(cert.expiryDate).toLocaleDateString()}
                      </p>
                    )}
                    {cert.credentialId && (
                      <p className="text-gray-600">
                        <span className="font-medium">Credential ID:</span>{" "}
                        {cert.credentialId}
                      </p>
                    )}
                    {cert.credentialUrl && (
                      <a
                        href={cert.credentialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-purple-600 hover:text-purple-800 font-medium inline-block"
                      >
                        🔗 View Credential
                      </a>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => handleDelete(cert.id)}
                  className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors duration-200 text-sm font-medium"
                >
                  Delete
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {certifications.length === 0 && (
        <div className="bg-white p-12 rounded-lg shadow-md border border-gray-200 text-center">
          <p className="text-gray-500 text-lg">No certifications found</p>
        </div>
      )}
    </div>
  );
}
