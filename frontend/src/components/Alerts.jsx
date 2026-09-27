import React, { useState } from "react";
import { Send, Bell, UserCheck, ShieldAlert, CheckCircle, Radio, Clock } from "lucide-react";
import { sendDisasterAlert } from "../utils/api";

export default function Alerts({ alertLogs, onNewAlertDispatched }) {
  const [district, setDistrict] = useState("Dehradun");
  const [message, setMessage] = useState("");
  const [recipients, setRecipients] = useState("District Emergency Control, Fire & Rescue, Panchayats");
  const [isSending, setIsSending] = useState(false);
  const [showSuccessOverlay, setShowSuccessOverlay] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;

    setIsSending(true);
    
    // Simulate radio/network broadcast latency
    setTimeout(async () => {
      try {
        const timestamp = new Date().toLocaleString("en-IN", {
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
          hour12: false
        }).replace(/\//g, "-");

        const res = await sendDisasterAlert({
          district,
          message,
          recipients,
          timestamp
        });

        if (res.success) {
          onNewAlertDispatched(res.alert);
          setMessage("");
          setShowSuccessOverlay(true);
          setTimeout(() => setShowSuccessOverlay(false), 2500);
        }
      } catch (error) {
        console.error("Alert dispatch failed:", error);
        alert("System Error: Failed to broadcast emergency alert.");
      } finally {
        setIsSending(false);
      }
    }, 1500);
  };

  const autofillTemplate = (type) => {
    if (type === "landslide") {
      setDistrict("Mussoorie");
      setRecipients("Dehradun District Collector, NDRF Uttarakhand, Mussoorie Civil Administration");
      setMessage("URGENT LANDSLIDE ALERT: Environmental sensors indicate high slope movement and rain threshold exceedance (24h rainfall > 250mm) near Mussoorie-Landour ridgeline. Immediate evacuation to Mussoorie Sports Complex is ordered.");
    } else if (type === "flood") {
      setDistrict("Rishikesh");
      setRecipients("Rishikesh Emergency Management, SDRF Uttarakhand, Triveni Ghat Control Room");
      setMessage("CRITICAL FLOOD WARNING: Ganga River levels have exceeded the danger mark at Rishikesh. Habitations near Ganga riverbed are advised to relocate immediately to IDPL Community Hall Shelter.");
    }
  };

  return (
    <div style={{ padding: "1.5rem", display: "flex", gap: "1.5rem", height: "calc(100vh - 4rem)", overflowY: "auto", flexWrap: "wrap", position: "relative" }}>
      
      {/* Success Notification Overlay */}
      {showSuccessOverlay && (
        <div style={{
          position: "absolute",
          top: "20px",
          right: "20px",
          zIndex: 2000,
          backgroundColor: "#10b981",
          color: "white",
          padding: "1rem 1.5rem",
          borderRadius: "8px",
          display: "flex",
          alignItems: "center",
          gap: "0.75rem",
          boxShadow: "0 10px 25px -5px rgba(16, 185, 129, 0.4)",
          animation: "fadeIn 0.25s ease-out"
        }}>
          <CheckCircle size={20} />
          <div>
            <div style={{ fontWeight: "700" }}>Alert Dispatched Successfully</div>
            <div style={{ fontSize: "0.75rem", opacity: 0.9 }}>Broadcasting via SMS & Email channels...</div>
          </div>
        </div>
      )}

      {/* Left Column: Dispatch Panel */}
      <div className="info-card" style={{ flex: "1 1 400px", display: "flex", flexDirection: "column", gap: "1.25rem", height: "fit-content" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <Bell size={22} color="#f59e0b" style={{ animation: "pulseGlow 2s infinite" }} />
          <span style={{ fontWeight: "700", fontSize: "1.15rem", color: "white" }}>Emergency Broadcast Console</span>
        </div>

        <div style={{ display: "flex", gap: "0.5rem" }}>
          <button 
            type="button"
            onClick={() => autofillTemplate("landslide")}
            style={{ 
              flex: 1, 
              fontSize: "0.75rem", 
              backgroundColor: "rgba(239, 68, 68, 0.1)", 
              color: "#ef4444", 
              border: "1px solid rgba(239, 68, 68, 0.3)" 
            }}
          >
            Autofill Landslide Temp
          </button>
          <button 
            type="button"
            onClick={() => autofillTemplate("flood")}
            style={{ 
              flex: 1, 
              fontSize: "0.75rem", 
              backgroundColor: "rgba(96, 165, 250, 0.1)", 
              color: "#60a5fa", 
              border: "1px solid rgba(96, 165, 250, 0.3)" 
            }}
          >
            Autofill Flood Temp
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div>
            <label style={{ fontSize: "0.8rem", color: "var(--text-muted)", display: "block", marginBottom: "0.25rem" }}>
              Target District / Region
            </label>
            <select 
              value={district} 
              onChange={(e) => setDistrict(e.target.value)} 
              style={{ width: "100%" }}
              disabled={isSending}
            >
              <option value="Dehradun">Dehradun Valley</option>
              <option value="Mussoorie">Mussoorie (Hills)</option>
              <option value="Rishikesh">Rishikesh (Lowlands)</option>
              <option value="Statewide">Entire District Control (Dehradun)</option>
            </select>
          </div>

          <div>
            <label style={{ fontSize: "0.8rem", color: "var(--text-muted)", display: "block", marginBottom: "0.25rem" }}>
              Broadcasting Recipients
            </label>
            <input
              type="text"
              value={recipients}
              onChange={(e) => setRecipients(e.target.value)}
              style={{ width: "100%", boxSizing: "border-box" }}
              disabled={isSending}
            />
          </div>

          <div>
            <label style={{ fontSize: "0.8rem", color: "var(--text-muted)", display: "block", marginBottom: "0.25rem" }}>
              Warning Message
            </label>
            <textarea
              rows="5"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Enter details, thresholds, and relocation site details here..."
              style={{ width: "100%", boxSizing: "border-box", resize: "none" }}
              required
              disabled={isSending}
            ></textarea>
          </div>

          <button 
            type="submit" 
            disabled={isSending || !message.trim()}
            style={{ 
              width: "100%", 
              backgroundColor: isSending ? "var(--bg-card-hover)" : "var(--primary)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "0.5rem"
            }}
          >
            {isSending ? (
              <>
                <Radio size={16} style={{ animation: "pulseGlow 1s infinite" }} />
                Broadcasting Signals...
              </>
            ) : (
              <>
                <Send size={16} />
                Send Emergency Warning
              </>
            )}
          </button>
        </form>
      </div>

      {/* Right Column: Historical Broadcast Logs */}
      <div className="info-card" style={{ flex: "2 1 500px", display: "flex", flexDirection: "column", gap: "1rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <Clock size={20} color="var(--text-muted)" />
          <span style={{ fontWeight: "700", fontSize: "1.1rem", color: "white" }}>Emergency Warning Audit Trail</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {alertLogs.map((log) => (
            <div 
              key={log.id} 
              style={{
                border: "1px solid var(--border-color)",
                borderRadius: "8px",
                padding: "1rem",
                backgroundColor: "var(--bg-darker)",
                position: "relative",
                display: "flex",
                flexDirection: "column",
                gap: "0.5rem"
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span className={`badge ${
                  log.district === "Dehradun" ? "badge-blue" : log.district === "Mussoorie" ? "badge-yellow" : log.district === "Rishikesh" ? "badge-green" : "badge-red"
                }`}>
                  {log.district}
                </span>
                <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{log.timestamp}</span>
              </div>

              <p style={{ margin: 0, fontSize: "0.9rem", color: "white", lineHeight: 1.4 }}>
                {log.message}
              </p>

              <div style={{ 
                borderTop: "1px solid var(--border-color)", 
                paddingTop: "0.5rem", 
                marginTop: "0.25rem",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                fontSize: "0.75rem",
                color: "var(--text-muted)"
              }}>
                <span style={{ display: "flex", alignItems: "center", gap: "0.25rem" }}>
                  <UserCheck size={12} />
                  Sent to: {log.recipients}
                </span>
                <span style={{ color: "#10b981", fontWeight: "600" }}>{log.status}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
      
    </div>
  );
}
