import React, { useState, useEffect } from "react";
import axios from "axios";
import { FaBell, FaAndroid, FaApple, FaGlobe, FaPaperPlane, FaSearch, FaCheckCircle, FaExclamationCircle } from "react-icons/fa";

interface Device {
  id: number;
  user_id: number;
  fcm_token: string;
  device_type: "android" | "ios" | "web";
  device_name: string | null;
  app_version: string | null;
  is_active: boolean;
  last_used_at: string | null;
  user?: {
    id: number;
    first_name: string;
    last_name: string;
    username: string;
    email: string;
  };
}

interface DeviceSummary {
  total_devices: number;
  active_devices: number;
  android_count: number;
  ios_count: number;
  web_count: number;
}

export default function AdminPushNotificationsPage() {
  const [summary, setSummary] = useState<DeviceSummary>({
    total_devices: 0,
    active_devices: 0,
    android_count: 0,
    ios_count: 0,
    web_count: 0,
  });
  const [devices, setDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState<string>("");

  // Notification form state
  const [targetType, setTargetType] = useState<"broadcast" | "user" | "topic">("broadcast");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [topic, setTopic] = useState("all_players");
  const [userId, setUserId] = useState<string>("");
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState<{ success: boolean; message: string } | null>(null);

  const fetchDevices = async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (filterType) params.device_type = filterType;
      if (search) params.search = search;

      const res = await axios.get("/api/v1/notifications/devices", { params });
      if (res.data) {
        setDevices(res.data.devices?.data || []);
        if (res.data.summary) {
          setSummary(res.data.summary);
        }
      }
    } catch (err) {
      console.error("Failed to load devices", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDevices();
  }, [filterType]);

  const handleSendNotification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !body) return;

    setSending(true);
    setFeedback(null);

    try {
      const payload: any = {
        title,
        body,
        target_type: targetType,
      };

      if (targetType === "topic") payload.topic = topic;
      if (targetType === "user") payload.user_id = parseInt(userId);

      const res = await axios.post("/api/v1/notifications/send", payload);
      setFeedback({
        success: true,
        message: res.data?.message || "Notification sent successfully!",
      });
      setTitle("");
      setBody("");
    } catch (err: any) {
      setFeedback({
        success: false,
        message: err.response?.data?.message || err.message || "Failed to dispatch notification.",
      });
    } finally {
      setSending(false);
    }
  };

  const getPlatformIcon = (type: string) => {
    switch (type) {
      case "android":
        return <FaAndroid className="text-green-500 inline mr-1" />;
      case "ios":
        return <FaApple className="text-gray-300 inline mr-1" />;
      default:
        return <FaGlobe className="text-blue-400 inline mr-1" />;
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <FaBell className="text-amber-400" /> Push Notifications & FCM Devices
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            Monitor registered mobile/web devices and broadcast Firebase Cloud Messaging notifications.
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="bg-slate-800/80 border border-slate-700/60 rounded-xl p-4">
          <div className="text-xs font-semibold text-gray-400 uppercase">Total Registered</div>
          <div className="text-2xl font-bold text-white mt-1">{summary.total_devices}</div>
        </div>
        <div className="bg-slate-800/80 border border-slate-700/60 rounded-xl p-4">
          <div className="text-xs font-semibold text-emerald-400 uppercase">Active Devices</div>
          <div className="text-2xl font-bold text-emerald-400 mt-1">{summary.active_devices}</div>
        </div>
        <div className="bg-slate-800/80 border border-slate-700/60 rounded-xl p-4">
          <div className="text-xs font-semibold text-green-400 uppercase flex items-center gap-1">
            <FaAndroid /> Android
          </div>
          <div className="text-2xl font-bold text-white mt-1">{summary.android_count}</div>
        </div>
        <div className="bg-slate-800/80 border border-slate-700/60 rounded-xl p-4">
          <div className="text-xs font-semibold text-slate-300 uppercase flex items-center gap-1">
            <FaApple /> iOS
          </div>
          <div className="text-2xl font-bold text-white mt-1">{summary.ios_count}</div>
        </div>
        <div className="bg-slate-800/80 border border-slate-700/60 rounded-xl p-4">
          <div className="text-xs font-semibold text-blue-400 uppercase flex items-center gap-1">
            <FaGlobe /> Web
          </div>
          <div className="text-2xl font-bold text-white mt-1">{summary.web_count}</div>
        </div>
      </div>

      {/* Dispatch Notification Form */}
      <div className="bg-slate-800/90 border border-slate-700/80 rounded-xl p-6 shadow-lg">
        <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <FaPaperPlane className="text-indigo-400" /> Send Push Notification
        </h2>

        {feedback && (
          <div
            className={`p-4 rounded-lg mb-4 flex items-center gap-2 text-sm ${
              feedback.success
                ? "bg-emerald-950/60 border border-emerald-600 text-emerald-300"
                : "bg-red-950/60 border border-red-600 text-red-300"
            }`}
          >
            {feedback.success ? <FaCheckCircle className="text-lg" /> : <FaExclamationCircle className="text-lg" />}
            {feedback.message}
          </div>
        )}

        <form onSubmit={handleSendNotification} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1">Target</label>
              <select
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
                value={targetType}
                onChange={(e) => setTargetType(e.target.value as any)}
              >
                <option value="broadcast">Broadcast to All Active Devices</option>
                <option value="topic">Topic Subscriber Group</option>
                <option value="user">Specific User ID</option>
              </select>
            </div>

            {targetType === "topic" && (
              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">Topic Name</label>
                <input
                  type="text"
                  placeholder="e.g. all_players, daily_rewards"
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                />
              </div>
            )}

            {targetType === "user" && (
              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">Target User ID</label>
                <input
                  type="number"
                  placeholder="User ID"
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                />
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1">Notification Title</label>
              <input
                type="text"
                placeholder="e.g. ⚽ Daily Bingo Reward is Ready!"
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1">Notification Message</label>
              <input
                type="text"
                placeholder="e.g. Claim your daily stamina pack and challenge top clubs today."
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
                value={body}
                onChange={(e) => setBody(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={sending}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-medium px-5 py-2 rounded-lg text-sm transition-colors flex items-center gap-2 disabled:opacity-50"
            >
              <FaPaperPlane /> {sending ? "Sending..." : "Dispatch Push Notification"}
            </button>
          </div>
        </form>
      </div>

      {/* Registered Devices List */}
      <div className="bg-slate-800/90 border border-slate-700/80 rounded-xl overflow-hidden shadow-lg">
        <div className="p-4 border-b border-slate-700/80 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-white">Registered User Devices</h2>
          <div className="flex items-center gap-3">
            <div className="relative">
              <FaSearch className="absolute left-3 top-3 text-gray-400 text-xs" />
              <input
                type="text"
                placeholder="Search user or device..."
                className="bg-slate-900 border border-slate-700 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-gray-400 focus:outline-none focus:border-indigo-500"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && fetchDevices()}
              />
            </div>
            <select
              className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
            >
              <option value="">All Platforms</option>
              <option value="android">Android</option>
              <option value="ios">iOS</option>
              <option value="web">Web</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-gray-300">
            <thead className="bg-slate-900/60 uppercase font-semibold text-gray-400 border-b border-slate-700/60">
              <tr>
                <th className="px-4 py-3">Platform</th>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Device Name</th>
                <th className="px-4 py-3">App Version</th>
                <th className="px-4 py-3">Token</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Last Active</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/40">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-gray-400">
                    Loading registered devices...
                  </td>
                </tr>
              ) : devices.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-gray-400">
                    No registered user devices found.
                  </td>
                </tr>
              ) : (
                devices.map((device) => (
                  <tr key={device.id} className="hover:bg-slate-700/30 transition-colors">
                    <td className="px-4 py-3 capitalize font-medium flex items-center">
                      {getPlatformIcon(device.device_type)} {device.device_type}
                    </td>
                    <td className="px-4 py-3">
                      {device.user ? (
                        <div>
                          <div className="font-semibold text-white">
                            {device.user.first_name} {device.user.last_name}
                          </div>
                          <div className="text-[11px] text-gray-400">@{device.user.username}</div>
                        </div>
                      ) : (
                        <span className="text-gray-500">User #{device.user_id}</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-gray-300">{device.device_name || "Unknown"}</td>
                    <td className="px-4 py-3 text-gray-400">{device.app_version || "1.0.0"}</td>
                    <td className="px-4 py-3 font-mono text-[11px] text-gray-400">
                      {device.fcm_token ? `${device.fcm_token.slice(0, 16)}...` : "—"}
                    </td>
                    <td className="px-4 py-3">
                      {device.is_active ? (
                        <span className="bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded text-[10px] font-semibold">
                          Active
                        </span>
                      ) : (
                        <span className="bg-gray-700/50 text-gray-400 px-2 py-0.5 rounded text-[10px] font-semibold">
                          Inactive
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-gray-400">
                      {device.last_used_at ? new Date(device.last_used_at).toLocaleString() : "Never"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

