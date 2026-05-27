// Wait for DOM to load
document.addEventListener("DOMContentLoaded", () => {
  // Elements
  const container = document.getElementById("graph-canvas");
  const searchInput = document.getElementById("node-search");
  const resetBtn = document.getElementById("reset-view");
  const detailsPlaceholder = document.getElementById("details-placeholder");
  const detailContent = document.getElementById("detail-content");
  const detailType = document.getElementById("detail-type");
  const detailTitle = document.getElementById("detail-title");
  const detailMeta = document.getElementById("detail-meta");
  const detailDesc = document.getElementById("detail-desc");
  const detailConnections = document.getElementById("detail-connections");

  // State Variables
  let network = null;
  let activeFilter = "all";
  let activeNarrative = null;
  let currentSearchQuery = "";
  let selectedNodeId = null;

  // Datasets for Vis.js
  let visNodes = new vis.DataSet([]);
  let visEdges = new vis.DataSet([]);

  // Node Styling Constants
  const colors = {
    Artist: { background: "#4ade80", border: "#22c55e", highlight: { background: "#86efac", border: "#4ade80" } },
    Institution_Studio: { background: "#a78bfa", border: "#7c3aed", highlight: { background: "#c4b5fd", border: "#a78bfa" } },
    Artwork: { background: "#fb923c", border: "#ea580c", highlight: { background: "#fed7aa", border: "#fb923c" } },
    Technique: { background: "#06b6d4", border: "#0891b2", highlight: { background: "#67e8f9", border: "#06b6d4" } },
    dimmed: { background: "#334155", border: "#1e293b", highlight: { background: "#475569", border: "#334155" } }
  };

  const shapes = {
    Artist: "dot",
    Institution_Studio: "square",
    Artwork: "triangle",
    Technique: "diamond"
  };

  // Edge Styling Constants
  const edgeColors = {
    STUDIED_UNDER: { color: "#a78bfa", highlight: "#c4b5fd", hover: "#a78bfa" },
    INFLUENCED_MATERIAL_TECHNIQUE: { color: "#22d3ee", highlight: "#67e8f9", hover: "#22d3ee" },
    CO_FOUNDED: { color: "#f43f5e", highlight: "#fda4af", hover: "#f43f5e" },
    WORKED_AT: { color: "#fbbf24", highlight: "#fde047", hover: "#fbbf24" },
    EXHIBITED_WITH: { color: "#94a3b8", highlight: "#cbd5e1", hover: "#94a3b8" },
    dimmed: { color: "#334155", highlight: "#475569", hover: "#334155" }
  };

  // Preset narrative nodes and edges
  const narrativeThemes = {
    translucency: {
      accentColor: "#22d3ee",
      nodes: ["agathe_sorel", "philadelphia_print_club", "sam_maitin", "mauricio_lasansky", "space_engraving_totem", "bertha_von_moschzisker", "acrylic_engraving"],
      edges: ["e6", "e7", "e22", "e17", "e_tech_sorel_acrylic"]
    },
    atelier17: {
      accentColor: "#4ade80",
      nodes: ["sw_hayter", "atelier_17", "krishna_reddy", "kaiko_moti", "agathe_sorel", "jennifer_dickson", "valerie_thornton", "gabor_peterdi", "minna_citron", "helen_phillips", "jackson_pollock", "louise_bourgeois", "joan_miro", "robert_motherwell", "max_ernst", "john_buckland_wright", "karl_schrag", "sue_fuller", "viscosity_printing", "soft_ground_collage"],
      edges: ["e1", "e_studied_reddy", "e_studied_moti", "e_studied_thornton", "e_studied_dickson", "e_studied_fuller", "e_inf_reddy_hayter", "e_inf_hayter_thornton", "e_inf_hayter_pollock", "e_inf_hayter_fuller", "e_inf_miro_hayter", "e_work_miro_a17", "e_work_bourgeois_a17", "e_work_pollock_a17", "e_work_motherwell_a17", "e_work_ernst_a17", "e_work_buckland_wright_a17", "e_work_schrag_a17", "e_work_fuller_a17", "e_tech_sorel_viscosity", "e_tech_hayter_viscosity", "e_tech_hayter_soft_ground", "e_tech_a17_viscosity", "e_tech_a17_soft_ground", "e_tech_reddy_viscosity"]
    },
    goldsmiths: {
      accentColor: "#fbbf24",
      nodes: ["stanley_anderson", "goldsmiths_college", "evelyn_gibbs", "paul_drury", "graham_sutherland", "robin_tanner", "anthony_gross", "agathe_sorel", "david_ferry", "stanley_jones", "peter_daglish", "slade_school", "camberwell_school", "curwen_studio", "curwen_print_study_centre", "line_engraving", "stone_lithography", "relief_printing", "john_buckland_wright", "michael_rothenstein", "bernard_cheese"],
      edges: ["e3", "e4", "e_studied_sutherland_goldsmiths", "e_studied_sutherland_anderson", "e_studied_drury_goldsmiths", "e_studied_drury_anderson", "e_studied_tanner_goldsmiths", "e_studied_tanner_anderson", "e_work_drury_goldsmiths", "e_work_anderson_goldsmiths", "e_work_gibbs_goldsmiths", "e_work_martin_goldsmiths", "e_work_sorel_goldsmiths", "e_studied_ferry_slade", "e_studied_ferry_jones", "e_studied_ferry_daglish", "e_work_daglish_slade", "e_work_ferry_curwen_centre", "e_inf_jones_ferry", "e_inf_daglish_ferry", "e_inf_anderson_sutherland", "e_inf_anderson_drury", "e_inf_anderson_tanner", "e_tech_anderson_line", "e_tech_sutherland_line", "e_tech_drury_line", "e_tech_goldsmiths_line", "e_tech_gibbs_relief", "e_tech_goldsmiths_relief", "e_tech_ferry_lithography", "e_tech_ferry_acrylic", "e_tech_jones_lithography", "e_tech_curwen_lithography", "e_work_jones_curwen", "e_cofound_jones_studio", "e_cofound_jones_centre", "e_work_cheese_camberwell", "e_tech_camberwell_acrylic", "e_tech_camberwell_viscosity", "e_tech_camberwell_line", "e_tech_camberwell_relief", "e_tech_camberwell_litho", "e_tech_buckland_wright_line", "e_tech_rothenstein_relief", "e_tech_cheese_litho"]
    },
    london: {
      accentColor: "#fb923c",
      nodes: ["david_bomberg", "borough_polytechnic", "frank_auerbach", "leon_kossoff", "lucian_freud", "rb_kitaj", "marc_balakjian", "studio_prints", "terry_willson", "palm_tree_studios", "marlborough_graphics", "joe_tilson", "marlborough_college", "william_morris_artist", "richard_shirley_smith", "victor_pasmore", "francis_bacon", "paula_rego", "henry_moore", "barbara_hepworth", "elisabeth_frink", "curwen_studio"],
      edges: ["e_studied_auerbach_bomberg", "e_work_bomberg_borough", "e_studied_kossoff_bomberg", "e_work_balakjian_studio", "e_work_kossoff_studio_prints", "e_work_freud_studio_prints", "e_work_auerbach_studio_prints", "e_work_auerbach_palm_tree", "e_work_willson_palm_tree", "e_work_auerbach_marlborough", "e_work_pasmore_marlborough", "e_work_bacon_marlborough", "e_work_rego_marlborough", "e_work_moore_marlborough", "e_work_hepworth_marlborough", "e_inf_bomberg_auerbach", "e_inf_balakjian_auerbach", "e_inf_tilson_auerbach", "e_inf_willson_auerbach", "e_inf_balakjian_freud", "e_inf_balakjian_kossoff", "e_inf_auerbach_kossoff", "e_work_moore_curwen", "e_work_hepworth_curwen", "e_work_frink_curwen", "e_work_rego_curwen", "e_inf_jones_moore", "e_inf_jones_hepworth", "e_inf_jones_rego", "e_inf_jones_frink"]
    },
    autonomy: {
      accentColor: "#c084fc",
      nodes: [
        "agathe_sorel", "michael_rothenstein", "julian_trevelyan", "anthony_gross", 
        "printmakers_council", "ecole_beaux_arts", "violent_dialogue", 
        "bernard_cheese", "merlyn_evans", "birgit_skiold", "stanley_jones", 
        "alistair_grant", "gertrude_hermes", "graham_sutherland", "john_piper", 
        "jennifer_dickson", "harry_eccleston"
      ],
      edges: [
        "e9", "e10", "e11", "e12", "e21", "e15", 
        "e_cofound_cheese", "e_cofound_evans", "e_cofound_skiold", "e_cofound_jones", 
        "e_cofound_grant", "e_cofound_hermes", "e_cofound_dickson", "e_cofound_eccleston",
        "e_work_eccleston_pmc"
      ]
    }
  };

  // Calculate badges on load
  function updateBadges() {
    const totalNodes = KNOWLEDGE_GRAPH_DATA.nodes.filter(n => n.type !== "Artwork").length;
    document.getElementById("badge-all").innerText = totalNodes;

    const studiedCount = KNOWLEDGE_GRAPH_DATA.edges.filter(e => e.type === "STUDIED_UNDER").length;
    document.getElementById("badge-studied").innerText = studiedCount;

    const influenceCount = KNOWLEDGE_GRAPH_DATA.edges.filter(e => e.type === "INFLUENCED_MATERIAL_TECHNIQUE").length;
    document.getElementById("badge-influence").innerText = influenceCount;

    const cofoundedCount = KNOWLEDGE_GRAPH_DATA.edges.filter(e => e.type === "CO_FOUNDED").length;
    document.getElementById("badge-cofounded").innerText = cofoundedCount;

    const workedCount = KNOWLEDGE_GRAPH_DATA.edges.filter(e => e.type === "WORKED_AT").length;
    document.getElementById("badge-worked").innerText = workedCount;

    // Hide the exhibited badge/filter since artworks are hidden
    document.getElementById("filter-exhibited").style.display = "none";
  }

  // Generate nodes list with appropriate styling and state
  function getStyledNodes() {
    const visibleNodes = KNOWLEDGE_GRAPH_DATA.nodes.filter(node => node.type !== "Artwork");
    return visibleNodes.map(node => {
      let isDimmed = false;

      // 1. Search Query Dimming
      if (currentSearchQuery) {
        const query = currentSearchQuery.toLowerCase();
        const labelMatch = node.label.toLowerCase().includes(query);
        const typeMatch = node.type.toLowerCase().includes(query);
        const bioMatch = node.properties.bio ? node.properties.bio.toLowerCase().includes(query) : false;
        
        let mediumMatch = false;
        if (node.properties.primary_mediums) {
          mediumMatch = node.properties.primary_mediums.some(m => m.toLowerCase().includes(query));
        }

        if (!labelMatch && !typeMatch && !bioMatch && !mediumMatch) {
          isDimmed = true;
        }
      }

      // 2. Narrative Dimming
      if (activeNarrative) {
        const theme = narrativeThemes[activeNarrative];
        if (!theme.nodes.includes(node.id)) {
          isDimmed = true;
        }
      }

      // 3. Filter Dimming (If filtering by connection type, only show nodes connected by that type)
      if (activeFilter !== "all" && !activeNarrative) {
        const hasMatchingEdge = KNOWLEDGE_GRAPH_DATA.edges.some(edge => {
          return edge.type === activeFilter && (edge.from === node.id || edge.to === node.id);
        });
        if (!hasMatchingEdge) {
          isDimmed = true;
        }
      }

      const style = isDimmed ? colors.dimmed : colors[node.type];
      const fontColor = isDimmed ? "#475569" : "#f8fafc";
      
      // Node visual customization
      return {
        id: node.id,
        label: node.label,
        shape: shapes[node.type],
        size: node.type === "Artist" ? 25 : node.type === "Institution_Studio" ? 28 : node.type === "Technique" ? 22 : 20,
        color: {
          background: style.background,
          border: style.border,
          highlight: style.highlight
        },
        font: {
          color: fontColor,
          size: 14,
          face: "Outfit",
          strokeWidth: 2,
          strokeColor: "#080b11"
        },
        borderWidth: 2,
        shadow: !isDimmed,
        title: `<b>${node.label}</b> (${node.type})<br>${node.properties.bio ? node.properties.bio.substring(0, 100) + '...' : ''}`
      };
    });
  }

  // Generate edges list with appropriate styling
  function getStyledEdges() {
    let filteredEdges = KNOWLEDGE_GRAPH_DATA.edges;

    // Filter by type if a specific filter is set
    if (activeFilter !== "all" && !activeNarrative) {
      filteredEdges = KNOWLEDGE_GRAPH_DATA.edges.filter(edge => edge.type === activeFilter);
    }

    // Filter out edges connected to hidden Artwork nodes
    filteredEdges = filteredEdges.filter(edge => {
      const fromNode = KNOWLEDGE_GRAPH_DATA.nodes.find(n => n.id === edge.from);
      const toNode = KNOWLEDGE_GRAPH_DATA.nodes.find(n => n.id === edge.to);
      return fromNode && fromNode.type !== "Artwork" && toNode && toNode.type !== "Artwork";
    });

    return filteredEdges.map(edge => {
      let isDimmed = false;

      // 1. Narrative Dimming
      if (activeNarrative) {
        const theme = narrativeThemes[activeNarrative];
        if (!theme.edges.includes(edge.id)) {
          isDimmed = true;
        }
      }

      // 2. Search Dimming (dim edge if either end node is dimmed)
      if (currentSearchQuery) {
        const styledNodes = getStyledNodes();
        const fromNode = styledNodes.find(n => n.id === edge.from);
        const toNode = styledNodes.find(n => n.id === edge.to);
        if ((fromNode && fromNode.color.background === colors.dimmed.background) || 
            (toNode && toNode.color.background === colors.dimmed.background)) {
          isDimmed = true;
        }
      }

      const style = isDimmed ? edgeColors.dimmed : edgeColors[edge.type];
      const dashes = edge.type === "INFLUENCED_MATERIAL_TECHNIQUE" || edge.type === "EXHIBITED_WITH";
      
      // Base title for tooltip
      let edgeLabel = edge.type.replace(/_/g, " ");
      let edgeTitle = `<b>${edgeLabel}</b>`;
      if (edge.properties.years) edgeTitle += ` (${edge.properties.years})`;
      if (edge.properties.year) edgeTitle += ` (${edge.properties.year})`;
      if (edge.properties.technique) edgeTitle += `<br>Technique: <i>${edge.properties.technique}</i>`;
      if (edge.properties.details) edgeTitle += `<br><span style="font-size:0.75rem">${edge.properties.details}</span>`;

      return {
        id: edge.id,
        from: edge.from,
        to: edge.to,
        color: {
          color: style.color,
          highlight: style.highlight,
          hover: style.hover,
          opacity: isDimmed ? 0.15 : 0.85
        },
        width: isDimmed ? 1 : 2.5,
        arrows: edge.type === "EXHIBITED_WITH" ? "" : "to",
        dashes: dashes,
        title: edgeTitle,
        smooth: {
          enabled: true,
          type: "curvedCW",
          roundness: 0.15
        }
      };
    });
  }

  // Initialize Network Visualizer
  function initNetwork() {
    visNodes.clear();
    visEdges.clear();
    
    visNodes.add(getStyledNodes());
    visEdges.add(getStyledEdges());

    const data = {
      nodes: visNodes,
      edges: visEdges
    };

    const options = {
      physics: {
        solver: "barnesHut",
        barnesHut: {
          gravitationalConstant: -2200,
          centralGravity: 0.2,
          springLength: 130,
          springConstant: 0.04,
          damping: 0.09,
          avoidOverlap: 0.8
        },
        stabilization: {
          iterations: 120,
          fit: true
        }
      },
      interaction: {
        hover: true,
        tooltipDelay: 150,
        selectable: true,
        selectConnectedEdges: true
      },
      edges: {
        font: {
          size: 10,
          face: "Inter"
        }
      }
    };

    network = new vis.Network(container, data, options);

    // Event Listeners
    network.on("selectNode", (params) => {
      const nodeId = params.nodes[0];
      showNodeDetails(nodeId);
    });

    network.on("selectEdge", (params) => {
      // If a node is selected, prioritize displaying node details
      if (params.nodes.length === 0 && params.edges.length === 1) {
        const edgeId = params.edges[0];
        showEdgeDetails(edgeId);
      }
    });

    network.on("deselectNode", () => {
      hideDetails();
    });

    network.on("deselectEdge", () => {
      hideDetails();
    });
  }

  // Update node & edge styling on state change
  function updateStyles() {
    if (!network) return;
    
    const updatedNodes = getStyledNodes();
    const updatedEdges = getStyledEdges();

    updatedNodes.forEach(node => {
      visNodes.update(node);
    });

    // Replace edges since list length can change dynamically due to filters
    visEdges.clear();
    visEdges.add(updatedEdges);
  }

  // Show Details of Selected Node
  function showNodeDetails(nodeId) {
    selectedNodeId = nodeId;
    const node = KNOWLEDGE_GRAPH_DATA.nodes.find(n => n.id === nodeId);
    if (!node) return;

    detailsPlaceholder.style.display = "none";
    detailContent.style.display = "flex";

    // Set badge style
    detailType.className = `detail-type-badge ${node.type}`;
    detailType.innerText = node.type.replace(/_/g, " ");

    detailTitle.innerText = node.label;
    detailDesc.innerText = node.properties.bio || "No details available.";

    // Meta details
    detailMeta.innerHTML = "";
    if (node.type === "Artist") {
      const yearsText = node.properties.death_year 
        ? `${node.properties.birth_year}–${node.properties.death_year}`
        : `Born ${node.properties.birth_year}`;
      
      detailMeta.innerHTML += `<div class="detail-meta-item">${yearsText}</div>`;
      
      if (node.properties.primary_mediums) {
        node.properties.primary_mediums.forEach(medium => {
          detailMeta.innerHTML += `<div class="detail-meta-item">${medium}</div>`;
        });
      }
    } else if (node.type === "Institution_Studio") {
      detailMeta.innerHTML += `<div class="detail-meta-item">${node.properties.city}, ${node.properties.country}</div>`;
      detailMeta.innerHTML += `<div class="detail-meta-item">${node.properties.type}</div>`;
    } else if (node.type === "Artwork") {
      detailMeta.innerHTML += `<div class="detail-meta-item">${node.properties.year}</div>`;
      detailMeta.innerHTML += `<div class="detail-meta-item">${node.properties.medium}</div>`;
    } else if (node.type === "Technique") {
      detailMeta.innerHTML += `<div class="detail-meta-item">${node.properties.classification}</div>`;
    }

    // Connections List
    detailConnections.innerHTML = "";
    let relatedEdges = KNOWLEDGE_GRAPH_DATA.edges.filter(edge => edge.from === nodeId || edge.to === nodeId);
    
    // Filter out connections to hidden Artwork nodes
    relatedEdges = relatedEdges.filter(edge => {
      const fromNode = KNOWLEDGE_GRAPH_DATA.nodes.find(n => n.id === edge.from);
      const toNode = KNOWLEDGE_GRAPH_DATA.nodes.find(n => n.id === edge.to);
      return fromNode && fromNode.type !== "Artwork" && toNode && toNode.type !== "Artwork";
    });
    
    if (relatedEdges.length === 0) {
      detailConnections.innerHTML = `<div style="font-size:0.8rem; color:var(--text-muted)">No direct connections recorded.</div>`;
      return;
    }

    relatedEdges.forEach(edge => {
      const isFromMe = edge.from === nodeId;
      const targetId = isFromMe ? edge.to : edge.from;
      const targetNode = KNOWLEDGE_GRAPH_DATA.nodes.find(n => n.id === targetId);
      if (!targetNode) return;

      let directionSymbol = "↔";
      let relationshipLabel = edge.type.replace(/_/g, " ");
      
      if (edge.type === "STUDIED_UNDER") directionSymbol = isFromMe ? "studied under ↗" : "taught ↙";
      else if (edge.type === "INFLUENCED_MATERIAL_TECHNIQUE") directionSymbol = isFromMe ? "influenced technique ↗" : "technique influenced by ↙";
      else if (edge.type === "CO_FOUNDED") directionSymbol = "co-founded ↗";
      else if (edge.type === "WORKED_AT") directionSymbol = isFromMe ? "worked at ↗" : "employed ↙";
      else if (edge.type === "EXHIBITED_WITH") directionSymbol = "exhibited with ↔";

      let contextInfo = "";
      if (edge.properties.years) contextInfo = edge.properties.years;
      if (edge.properties.year) contextInfo = edge.properties.year.toString();
      if (edge.properties.technique) contextInfo += ` (using ${edge.properties.technique})`;
      if (edge.properties.exhibition) contextInfo += ` (at ${edge.properties.exhibition})`;

      const connItem = document.createElement("div");
      connItem.className = "connection-item";
      connItem.innerHTML = `
        <div class="connection-rel-type">${relationshipLabel} ${directionSymbol}</div>
        <div class="connection-target-name">${targetNode.label}</div>
        ${contextInfo ? `<div class="connection-context">${contextInfo}</div>` : ""}
      `;
      
      connItem.addEventListener("click", (e) => {
        e.stopPropagation();
        focusOnNode(targetId);
      });

      detailConnections.appendChild(connItem);
    });
  }

  // Show Details of Selected Edge
  function showEdgeDetails(edgeId) {
    const edge = KNOWLEDGE_GRAPH_DATA.edges.find(e => e.id === edgeId);
    if (!edge) return;

    const fromNode = KNOWLEDGE_GRAPH_DATA.nodes.find(n => n.id === edge.from);
    const toNode = KNOWLEDGE_GRAPH_DATA.nodes.find(n => n.id === edge.to);

    detailsPlaceholder.style.display = "none";
    detailContent.style.display = "flex";

    detailType.className = `detail-type-badge`;
    detailType.style.background = "rgba(34, 211, 238, 0.15)";
    detailType.style.color = "var(--accent-cyan)";
    detailType.style.border = "1px solid rgba(34, 211, 238, 0.25)";
    detailType.innerText = "Relationship";

    detailTitle.innerText = `${fromNode.label} ➔ ${toNode.label}`;
    
    // Meta
    detailMeta.innerHTML = "";
    detailMeta.innerHTML += `<div class="detail-meta-item">${edge.type.replace(/_/g, " ")}</div>`;
    if (edge.properties.years) detailMeta.innerHTML += `<div class="detail-meta-item">Years: ${edge.properties.years}</div>`;
    if (edge.properties.year) detailMeta.innerHTML += `<div class="detail-meta-item">Year: ${edge.properties.year}</div>`;
    if (edge.properties.technique) detailMeta.innerHTML += `<div class="detail-meta-item">Medium: ${edge.properties.technique}</div>`;
    if (edge.properties.exhibition) detailMeta.innerHTML += `<div class="detail-meta-item">Exhibition: ${edge.properties.exhibition}</div>`;

    detailDesc.innerText = edge.properties.details || "This relationship represents a documented art-historical connection or dialogue.";
    
    // Related participants
    detailConnections.innerHTML = `
      <div class="connection-item" id="btn-from-node">
        <div class="connection-rel-type">Source Entity</div>
        <div class="connection-target-name">${fromNode.label} (${fromNode.type})</div>
      </div>
      <div class="connection-item" id="btn-to-node" style="margin-top: 8px;">
        <div class="connection-rel-type">Target Entity</div>
        <div class="connection-target-name">${toNode.label} (${toNode.type})</div>
      </div>
    `;

    document.getElementById("btn-from-node").addEventListener("click", () => focusOnNode(fromNode.id));
    document.getElementById("btn-to-node").addEventListener("click", () => focusOnNode(toNode.id));
  }

  // Clear details pane
  function hideDetails() {
    selectedNodeId = null;
    detailContent.style.display = "none";
    detailsPlaceholder.style.display = "flex";
  }

  // Pan and zoom focus on a specific node
  function focusOnNode(nodeId) {
    if (!network) return;
    network.selectNodes([nodeId]);
    showNodeDetails(nodeId);
    network.focus(nodeId, {
      scale: 1.15,
      animation: {
        duration: 800,
        easingFunction: "easeInOutQuad"
      }
    });
  }

  // Filters setup
  const filterButtons = document.querySelectorAll(".filter-btn");
  filterButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      // Deactivate narrative mode when switching to general relationship filters
      clearNarrativeModes();
      
      filterButtons.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");

      activeFilter = btn.getAttribute("data-type");
      updateStyles();
      
      // Auto-fit network layout
      setTimeout(() => {
        network.fit({ animation: { duration: 600 } });
      }, 100);
    });
  });

  // Narrative Mode Cards click actions
  const narratives = {
    translucency: document.getElementById("narrative-translucency"),
    atelier17: document.getElementById("narrative-atelier17"),
    goldsmiths: document.getElementById("narrative-goldsmiths"),
    london: document.getElementById("narrative-london"),
    autonomy: document.getElementById("narrative-autonomy")
  };

  Object.entries(narratives).forEach(([key, card]) => {
    if (!card) return;
    card.addEventListener("click", () => {
      const isAlreadyActive = card.classList.contains("active");
      
      // Clear filters/narratives
      clearNarrativeModes();
      
      if (!isAlreadyActive) {
        card.classList.add("active");
        activeNarrative = key;
        
        // Match relation filter active state to clean up UI
        filterButtons.forEach(b => b.classList.remove("active"));
        document.getElementById("filter-all").classList.add("active");
        activeFilter = "all";

        updateStyles();
        
        // Highlight first key node of the narrative in detail card
        const focalNodes = {
          translucency: "agathe_sorel",
          atelier17: "atelier_17",
          goldsmiths: "goldsmiths_college",
          london: "frank_auerbach",
          autonomy: "printmakers_council"
        };
        
        setTimeout(() => {
          focusOnNode(focalNodes[key]);
        }, 150);
      } else {
        updateStyles();
        hideDetails();
      }
    });
  });

  function clearNarrativeModes() {
    activeNarrative = null;
    Object.values(narratives).forEach(card => card.classList.remove("active"));
  }

  // Search input typing handler
  searchInput.addEventListener("input", (e) => {
    currentSearchQuery = e.target.value;
    updateStyles();
  });

  // Reset view button handler
  resetBtn.addEventListener("click", () => {
    // Clear states
    clearNarrativeModes();
    searchInput.value = "";
    currentSearchQuery = "";
    
    filterButtons.forEach(b => b.classList.remove("active"));
    document.getElementById("filter-all").classList.add("active");
    activeFilter = "all";

    updateStyles();
    hideDetails();

    if (network) {
      network.fit({
        animation: {
          duration: 1000,
          easingFunction: "easeInOutQuad"
        }
      });
    }
  });

  // Initialize Web App
  updateBadges();
  initNetwork();
});
