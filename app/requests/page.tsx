"use client";

export default function RequestsPage() {

  return (
<main style={{

      minHeight: "100vh",

      padding: "32px 20px",

      background: "#f8fafc"

    }}>
<div style={{ maxWidth: "900px", margin: "0 auto" }}>
<h1 style={{ fontSize: "28px", fontWeight: 700 }}>

          Ride Requests
</h1>
<p style={{ color: "#64748b", marginTop: "8px" }}>

          Manage requests from employees who want to join your rides.
</p>
<div style={{

          marginTop: "32px",

          padding: "40px 20px",

          background: "white",

          borderRadius: "16px",

          textAlign: "center",

          border: "1px solid #e2e8f0"

        }}>
<h2 style={{ fontSize: "20px", fontWeight: 600 }}>

            No requests yet
</h2>
<p style={{ color: "#64748b", marginTop: "10px" }}>

            New ride requests will appear here.
</p>
</div>
</div>
</main>

  );

}
 
