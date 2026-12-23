import { invoke } from "@tauri-apps/api/core";
import cytoscape, { type Core } from "cytoscape";
import { getCurrentUser } from "$lib/auth";

const WS_BASE_URL = import.meta.env.VITE_OSINT_WS_URL || "ws://localhost:8080/ingest";

export type GraphMeta = {
  id: string;
  name: string;
  is_default?: boolean;
  created_at?: number;
};

export type TransformStatusState = {
  status: "idle" | "running" | "completed" | "failed";
  source: string;
  nodeId: string;
  query: string;
  stage: string;
  message: string;
  updatedAt: number | null;
};

export function getNodeDisplayLabel(n: any): string {
  const props = n?.properties ?? {};
  const primary = n?.labels?.[0] ?? "";

  if (props.name) return String(props.name);
  if (props.domain) return String(props.domain);
  if (props.ip) return String(props.ip);
  if (props.address) return String(props.address);
  if (props.username) return String(props.username);
  if (props.number) return String(props.number);
  if (props.port) {
    const proto = props.protocol ? `/${props.protocol}` : "";
    const svc = props.service ? ` (${props.service})` : "";
    return `${props.port}${proto}${svc}`;
  }
  if (props.as || props.asname) {
    return [props.as, props.asname].filter(Boolean).join(" ");
  }
  if (props.city || props.country) {
    return [props.city, props.country].filter(Boolean).join(", ");
  }
  if (props.registrar) return String(props.registrar);
  if (props.type && props.value) {
    const v = String(props.value);
    return `${props.type}: ${v.length > 28 ? v.slice(0, 28) + "…" : v}`;
  }
  if (props.value) {
    const v = String(props.value);
    return v.length > 32 ? v.slice(0, 32) + "…" : v;
  }
  if (props.url) {
    const u = String(props.url).replace(/^https?:\/\//, "");
    return u.length > 32 ? u.slice(0, 32) + "…" : u;
  }
  if (props["File Name"]) return String(props["File Name"]);
  if (props.file_name) return String(props.file_name);
  if (props.org) return String(props.org);
  return primary || String(n?.id ?? "");
}

export function createCy(container: HTMLElement, elements: any, isSelectMode = false): Core {
  return cytoscape({
    container,
    boxSelectionEnabled: isSelectMode,
    userPanningEnabled: !isSelectMode,
    elements,
    style: [
      {
        selector: "node",
        style: {
          "background-color": "#2dd4bf",
          "width": 28,
          "height": 28,
          label: "data(label)",
          color: "#f3f4f6",
          "font-size": "10px",
          "font-weight": 500,
          "text-valign": "bottom",
          "text-halign": "center",
          "text-margin-y": 5,
          "text-wrap": "ellipsis",
          "text-max-width": "140px",
          "text-outline-color": "#0f172a",
          "text-outline-width": 2,
          "text-outline-opacity": 0.9,
        },
      },
      { selector: 'node[primaryLabel = "Domain"]', style: { "background-color": "#38bdf8" } },
      { selector: 'node[primaryLabel = "IP Address"]', style: { "background-color": "#818cf8" } },
      { selector: 'node[primaryLabel = "Email"]', style: { "background-color": "#f472b6" } },
      { selector: 'node[primaryLabel = "Username"]', style: { "background-color": "#fb923c" } },
      { selector: 'node[primaryLabel = "Phone Number"]', style: { "background-color": "#a78bfa" } },
      { selector: 'node[primaryLabel = "PhoneInfo"]', style: { "background-color": "#8b5cf6" } },
      { selector: 'node[primaryLabel = "Carrier"]', style: { "background-color": "#fb7185" } },
      { selector: 'node[primaryLabel = "Port"]', style: { "background-color": "#facc15" } },
      { selector: 'node[primaryLabel = "ASN"]', style: { "background-color": "#34d399" } },
      { selector: 'node[primaryLabel = "Location"]', style: { "background-color": "#22d3ee" } },
      { selector: 'node[primaryLabel = "WhoisRecord"]', style: { "background-color": "#c084fc" } },
      { selector: 'node[primaryLabel = "DNSRecord"]', style: { "background-color": "#94a3b8" } },
      { selector: 'node[primaryLabel = "Site"]', style: { "background-color": "#4ade80" } },
      {
        selector: "node:selected",
        style: {
          "border-width": "3px",
          "border-color": "#fbbf24",
          "underlay-color": "#fbbf24",
          "underlay-opacity": 0.2,
          "underlay-padding": 4,
        },
      },
      {
        selector: "edge",
        style: {
          "curve-style": "bezier",
          "target-arrow-shape": "triangle",
          "target-arrow-color": "#64748b",
          "arrow-scale": 0.8,
          "line-color": "#64748b",
          width: 1.5,
          label: "data(label)",
          "font-size": "7px",
          color: "#94a3b8",
          "text-rotation": "autorotate",
          "text-margin-y": -6,
          "text-outline-color": "#0f172a",
          "text-outline-width": 1.5,
        },
      },
      {
        selector: "edge:selected",
        style: {
          "line-color": "#fbbf24",
          "target-arrow-color": "#fbbf24",
          width: 2.5,
          color: "#fde68a",
        },
      },
    ],
    layout: { name: "grid" },
  });
}

export function setSelectionMode(cy: Core | null, isSelectMode: boolean) {
  if (!cy) return;
  cy.userPanningEnabled(!isSelectMode);
  cy.boxSelectionEnabled(isSelectMode);
  const el = cy.container();
  if (el) {
    el.style.cursor = isSelectMode ? "crosshair" : "default";
  }
}

class GraphState {
  currentProjectId = $state<string | null>(null);
  graphs = $state<GraphMeta[]>([]);
  openTabIds = $state<string[]>([]);
  activeGraphId = $state<string | null>(null);
  nodes = $state<any[]>([]);
  edges = $state<any[]>([]);
  actionMap = $state<Record<string, any>>({});
  // Updated to handle multiple selections
  selectedNodes = $state<any[]>([]);
  editingNodeId = $state<string | null>(null);
  isLoading = $state(false);

  openTabs = $derived(
    this.openTabIds
      .map((id) => this.graphs.find((g) => g.id === id))
      .filter((g): g is GraphMeta => Boolean(g)),
  );
  closedGraphs = $derived(
    this.graphs.filter((g) => !this.openTabIds.includes(g.id)),
  );
  transformStatus = $state<TransformStatusState>({
    status: "idle",
    source: "",
    nodeId: "",
    query: "",
    stage: "",
    message: "",
    updatedAt: null,
  });
  isTransformRunning = $derived(this.transformStatus.status === "running");
  private transformSocket: WebSocket | null = null;

  // Helper for single-node legacy components
  selectedNode = $derived(this.selectedNodes.length > 0 ? this.selectedNodes[0] : null);

  elements = $derived({
    nodes: this.nodes.map(n => ({
      group: "nodes",
      data: {
        id: n.id,
        label: getNodeDisplayLabel(n),
        properties: n.properties,
        primaryLabel: n.labels[0] 
      },
      classes: n.labels.join(" ")
    })),
    edges: this.edges.map(e => ({
      group: "edges",
      data: {
        id: e.id,
        source: e.source,
        target: e.target,
        label: e.rel_type,
        properties: e.properties
      },
      classes: e.rel_type
    }))
  });

  private tabsStorageKey(projectId: string) {
    return `osint_graph_tabs_${projectId}`;
  }

  private persistTabState(projectId: string) {
    if (typeof localStorage === "undefined") return;
    try {
      localStorage.setItem(
        this.tabsStorageKey(projectId),
        JSON.stringify({
          openTabIds: this.openTabIds,
          activeGraphId: this.activeGraphId,
        }),
      );
    } catch {
      // ignore storage quota errors
    }
  }

  async loadGraphs(projectId: string) {
    const user = getCurrentUser();
    if (!user || !projectId) return;
    this.currentProjectId = projectId;

    let loadedGraphs: GraphMeta[] = [
      { id: projectId, name: "Main Graph", is_default: true, created_at: 0 },
    ];
    try {
      const raw: string = await invoke("list_graphs", {
        userId: String(user.user_id),
        projectId,
      });
      const parsed = JSON.parse(raw);
      const data = parsed?.data ?? parsed;
      if (Array.isArray(data?.graphs) && data.graphs.length > 0) {
        loadedGraphs = data.graphs;
      }
    } catch (e) {
      console.error("Failed to list graphs:", e);
    }

    this.graphs = loadedGraphs;
    const validIds = new Set(loadedGraphs.map((g) => g.id));

    let restoredOpen: string[] = [];
    let restoredActive: string | null = null;
    if (typeof localStorage !== "undefined") {
      try {
        const rawSaved = localStorage.getItem(this.tabsStorageKey(projectId));
        if (rawSaved) {
          const saved = JSON.parse(rawSaved);
          if (Array.isArray(saved.openTabIds)) {
            restoredOpen = saved.openTabIds.filter((id: string) => validIds.has(id));
          }
          if (typeof saved.activeGraphId === "string" && validIds.has(saved.activeGraphId)) {
            restoredActive = saved.activeGraphId;
          }
        } else {
          restoredOpen = [loadedGraphs[0].id];
          restoredActive = loadedGraphs[0].id;
        }
      } catch {
        restoredOpen = [loadedGraphs[0].id];
        restoredActive = loadedGraphs[0].id;
      }
    } else {
      restoredOpen = [loadedGraphs[0].id];
      restoredActive = loadedGraphs[0].id;
    }

    this.openTabIds = restoredOpen;
    if (restoredActive && restoredOpen.includes(restoredActive)) {
      this.activeGraphId = restoredActive;
    } else {
      this.activeGraphId = restoredOpen[0] ?? null;
    }
    this.persistTabState(projectId);
  }

  async createGraph(name: string): Promise<GraphMeta | null> {
    const user = getCurrentUser();
    const projectId = this.currentProjectId;
    const cleanName = name.trim();
    if (!user || !projectId || !cleanName) return null;

    const raw: string = await invoke("create_graph", {
      userId: String(user.user_id),
      projectId,
      name: cleanName,
    });
    const parsed = JSON.parse(raw);
    const data = parsed?.data ?? parsed;
    const created: GraphMeta | undefined = data?.graph;
    if (!created) return null;

    this.graphs = [...this.graphs, created];
    if (!this.openTabIds.includes(created.id)) {
      this.openTabIds = [...this.openTabIds, created.id];
    }
    this.activeGraphId = created.id;
    this.clearSelection();
    this.nodes = [];
    this.edges = [];
    this.persistTabState(projectId);
    return created;
  }

  async switchGraph(graphId: string) {
    const projectId = this.currentProjectId;
    if (!projectId || this.activeGraphId === graphId) return;
    if (!this.openTabIds.includes(graphId)) {
      this.openTabIds = [...this.openTabIds, graphId];
    }
    this.activeGraphId = graphId;
    this.clearSelection();
    this.nodes = [];
    this.edges = [];
    this.persistTabState(projectId);
    await this.loadData(projectId, graphId);
  }

  async openGraphTab(graphId: string) {
    await this.switchGraph(graphId);
  }

  async closeGraphTab(graphId: string) {
    const projectId = this.currentProjectId;
    if (!projectId) return;
    const idx = this.openTabIds.indexOf(graphId);
    if (idx === -1) return;

    const nextOpen = this.openTabIds.filter((id) => id !== graphId);
    this.openTabIds = nextOpen;

    if (this.activeGraphId === graphId) {
      const nextActive = nextOpen[Math.min(idx, nextOpen.length - 1)] ?? null;
      this.activeGraphId = nextActive;
      this.clearSelection();
      if (nextActive) {
        await this.loadData(projectId, nextActive);
      } else {
        this.nodes = [];
        this.edges = [];
      }
    }
    this.persistTabState(projectId);
  }

  async loadData(projectId?: string, graphId?: string) {
    const pid = projectId ?? this.currentProjectId;
    const gid = graphId ?? this.activeGraphId ?? pid;
    const user = getCurrentUser();
    if (!pid || !gid || !user) return;
    this.currentProjectId = pid;
    this.activeGraphId = gid;
    this.isLoading = true;
    try {
      const rawGraph: string = await invoke("fetch_graph", {
        userId: String(user.user_id),
        projectId: pid,
        graphId: gid,
      });
      const graphData = JSON.parse(rawGraph);
      this.nodes = graphData.nodes;
      this.edges = graphData.edges;

      const rawActions: string = await invoke("get_action_map");
      const actionResponse = JSON.parse(rawActions);
      this.actionMap = actionResponse.message || {};
    } catch (e) {
      console.error("Failed to load graph data:", e);
    } finally {
      this.isLoading = false;
    }
  }

  getActionsForNode(label: string) {
    return this.actionMap[label] || [];
  }

  clearSelection() {
    this.selectedNodes = [];
    this.editingNodeId = null;
  }

  startEditingNode(nodeId: string) {
    this.editingNodeId = nodeId;
  }

  cancelEditing() {
    this.editingNodeId = null;
  }

  async updateNode(nodeId: string, updates: Record<string, string>) {
    const user = getCurrentUser();
    const projectId = this.currentProjectId;
    const graphId = this.activeGraphId ?? projectId;
    if (!user || !projectId || !graphId) {
      throw new Error("Missing user or project context");
    }

    await invoke("update_node", {
      userId: String(user.user_id),
      projectId,
      graphId,
      id: nodeId,
      updates,
    });
    this.editingNodeId = null;
    await this.loadData(projectId, graphId);
  }

  async duplicateNodes(ids: string[]) {
    if (ids.length === 0) return;
    const user = getCurrentUser();
    const projectId = this.currentProjectId;
    const graphId = this.activeGraphId ?? projectId;
    if (!user || !projectId || !graphId) {
      throw new Error("Missing user or project context");
    }

    await invoke("clone_node", {
      userId: String(user.user_id),
      projectId,
      graphId,
      ids,
    });
    await this.loadData(projectId, graphId);
  }

  async moveNodes(ids: string[], targetGraphId: string) {
    if (ids.length === 0) return;
    const user = getCurrentUser();
    const projectId = this.currentProjectId;
    const graphId = this.activeGraphId ?? projectId;
    if (!user || !projectId || !graphId) {
      throw new Error("Missing user or project context");
    }

    await invoke("move_nodes", {
      userId: String(user.user_id),
      projectId,
      graphId,
      targetGraphId,
      ids,
    });
    this.clearSelection();
    await this.loadData(projectId, graphId);
  }

  async moveNodesToNewGraph(ids: string[], name: string): Promise<GraphMeta | null> {
    const user = getCurrentUser();
    const projectId = this.currentProjectId;
    const sourceGraphId = this.activeGraphId ?? projectId;
    const cleanName = name.trim();
    if (ids.length === 0 || !user || !projectId || !sourceGraphId || !cleanName) {
      throw new Error("Missing selection, graph name, or project context");
    }

    const raw: string = await invoke("create_graph", {
      userId: String(user.user_id),
      projectId,
      name: cleanName,
    });
    const parsed = JSON.parse(raw);
    const data = parsed?.data ?? parsed;
    const created: GraphMeta | undefined = data?.graph;
    if (!created) {
      throw new Error("Failed to create new graph");
    }

    await invoke("move_nodes", {
      userId: String(user.user_id),
      projectId,
      graphId: sourceGraphId,
      targetGraphId: created.id,
      ids,
    });

    this.graphs = [...this.graphs, created];
    if (!this.openTabIds.includes(created.id)) {
      this.openTabIds = [...this.openTabIds, created.id];
    }
    this.activeGraphId = created.id;
    this.clearSelection();
    this.nodes = [];
    this.edges = [];
    this.persistTabState(projectId);
    await this.loadData(projectId, created.id);
    return created;
  }

  async copyNodes(ids: string[], targetGraphId: string) {
    if (ids.length === 0) return;
    const user = getCurrentUser();
    const projectId = this.currentProjectId;
    const graphId = this.activeGraphId ?? projectId;
    if (!user || !projectId || !graphId) {
      throw new Error("Missing user or project context");
    }

    await invoke("clone_node", {
      userId: String(user.user_id),
      projectId,
      graphId,
      targetGraphId,
      ids,
    });
  }

  async copyNodesToNewGraph(ids: string[], name: string): Promise<GraphMeta | null> {
    const user = getCurrentUser();
    const projectId = this.currentProjectId;
    const sourceGraphId = this.activeGraphId ?? projectId;
    const cleanName = name.trim();
    if (ids.length === 0 || !user || !projectId || !sourceGraphId || !cleanName) {
      throw new Error("Missing selection, graph name, or project context");
    }

    const raw: string = await invoke("create_graph", {
      userId: String(user.user_id),
      projectId,
      name: cleanName,
    });
    const parsed = JSON.parse(raw);
    const data = parsed?.data ?? parsed;
    const created: GraphMeta | undefined = data?.graph;
    if (!created) {
      throw new Error("Failed to create new graph");
    }

    await invoke("clone_node", {
      userId: String(user.user_id),
      projectId,
      graphId: sourceGraphId,
      targetGraphId: created.id,
      ids,
    });

    this.graphs = [...this.graphs, created];
    if (!this.openTabIds.includes(created.id)) {
      this.openTabIds = [...this.openTabIds, created.id];
    }
    this.activeGraphId = created.id;
    this.clearSelection();
    this.nodes = [];
    this.edges = [];
    this.persistTabState(projectId);
    await this.loadData(projectId, created.id);
    return created;
  }

  clearTransformStatus() {
    if (this.isTransformRunning) return;
    this.transformStatus = {
      status: "idle",
      source: "",
      nodeId: "",
      query: "",
      stage: "",
      message: "",
      updatedAt: null,
    };
  }

  async runTransform(source: string, nodeId: string, query: string) {
    if (this.isTransformRunning) return;

    const user = getCurrentUser();
    const projectId = this.currentProjectId;
    const graphId = this.activeGraphId ?? projectId;
    if (!user || !projectId || !graphId) {
      this.transformStatus = {
        status: "failed",
        source,
        nodeId,
        query: query ?? "",
        stage: "",
        message: "Missing user or project context",
        updatedAt: Date.now(),
      };
      return;
    }
    if (!query) {
      this.transformStatus = {
        status: "failed",
        source,
        nodeId,
        query: "",
        stage: "",
        message: "Node is missing required property",
        updatedAt: Date.now(),
      };
      return;
    }

    const cleanQuery = String(query);
    this.transformStatus = {
      status: "running",
      source,
      nodeId,
      query: cleanQuery,
      stage: "",
      message: "Starting...",
      updatedAt: Date.now(),
    };

    let finished = false;
    try {
      const token = user.access_token || "";
      const wsUrl = `${WS_BASE_URL}/ws/transforms/${encodeURIComponent(nodeId)}?token=${encodeURIComponent(token)}`;
      this.transformSocket?.close();
      const socket = new WebSocket(wsUrl);
      this.transformSocket = socket;

      socket.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);
          const detail = payload?.data?.detail || payload?.data?.message || payload?.status || event.data;
          const stage = payload?.data?.stage || this.transformStatus.stage;
          const st = payload?.status?.toLowerCase();

          if (st === "completed") {
            finished = true;
            this.transformStatus = {
              status: "completed",
              source,
              nodeId,
              query: cleanQuery,
              stage,
              message: detail,
              updatedAt: Date.now(),
            };
            socket.close();
            this.transformSocket = null;
            this.loadData(projectId, graphId);
          } else if (st === "failed") {
            finished = true;
            this.transformStatus = {
              status: "failed",
              source,
              nodeId,
              query: cleanQuery,
              stage,
              message: detail,
              updatedAt: Date.now(),
            };
            socket.close();
            this.transformSocket = null;
          } else {
            this.transformStatus = {
              ...this.transformStatus,
              status: "running",
              stage,
              message: detail,
              updatedAt: Date.now(),
            };
          }
        } catch {
          this.transformStatus = {
            ...this.transformStatus,
            message: String(event.data),
            updatedAt: Date.now(),
          };
        }
      };

      socket.onerror = (error) => {
        console.error("WS Error:", error);
        if (!finished) {
          finished = true;
          this.transformStatus = {
            ...this.transformStatus,
            status: "failed",
            message: "WebSocket connection failed",
            updatedAt: Date.now(),
          };
        }
        this.transformSocket = null;
      };

      socket.onclose = () => {
        if (this.transformSocket === socket) {
          this.transformSocket = null;
        }
        if (!finished && this.transformStatus.status === "running") {
          this.transformStatus = {
            ...this.transformStatus,
            status: "failed",
            message: "Connection closed before completion",
            updatedAt: Date.now(),
          };
        }
      };

      await invoke("run_transform", {
        source,
        nodeId,
        query: cleanQuery,
        userId: String(user.user_id),
        projectId,
        graphId,
      });
    } catch (e) {
      console.error("Transform Error:", e);
      finished = true;
      this.transformSocket?.close();
      this.transformSocket = null;
      this.transformStatus = {
        ...this.transformStatus,
        status: "failed",
        message: typeof e === "string" ? e : "Transform failed",
        updatedAt: Date.now(),
      };
    }
  }
}

export const graph = new GraphState();