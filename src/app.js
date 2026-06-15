/* ==========================================================================
   Р“Р›РћР‘РђР›Р¬РќР«Р™ РћР РљР•РЎРўР РђРўРћР  РџР РР›РћР–Р•РќРРЇ S.COST: Р”РР РР–Р•Р  РЎРћР‘Р«РўРР™
   S.Cost / src / app.js
   ========================================================================== */

// Р“Р»РѕР±Р°Р»СЊРЅС‹Рµ СЃСЃС‹Р»РєРё РЅР° DOM-СЌР»РµРјРµРЅС‚С‹ РѕР±С‰РµРіРѕ РєР°СЂРєР°СЃР° S.Cost
const DOM = {
  tabStandard: document.getElementById('tab-standard'),
  tabAI: document.getElementById('tab-ai'),
  paneStandard: document.getElementById('pane-standard'),
  paneAI: document.getElementById('pane-ai'),
  btnTriggerAIChat: document.getElementById('btn-trigger-ai-chat'),
  aiAlertDot: document.getElementById('ai-alert-dot'),
};

let isSimulating = false;
let localSimulating = {};

function runAppStep(label, action) {
  try {
    if (typeof action === 'function') action();
  } catch (error) {
    console.error(`S.Cost App: step failed [${label}]`, error);
  }
}

// РРќРР¦РРђР›РР—РђР¦РРЇ РџР РР›РћР–Р•РќРРЇ
document.addEventListener('DOMContentLoaded', () => {
  console.log('S.Cost App: initializing application shell...');

  runAppStep('standard-upload-tab', () => {
    if (window.initStandardUploadTab) window.initStandardUploadTab();
  });

  runAppStep('tab-switcher', setupTabSwitcher);
  runAppStep('event-bridge', setupEventBridge);
  runAppStep('split-resize', setupSplitLayoutResize);

  runAppStep('file-tree', () => {
    if (window.initFileTree) window.initFileTree();
  });

  runAppStep('metadata-panel', () => {
    if (window.initMetadataPanel) window.initMetadataPanel();
  });

  runAppStep('ai-drawer', () => {
    if (window.initAIDrawer) window.initAIDrawer();
  });

  runAppStep('initial-error-state', setInitialErrorState);


});

/**
 * РЈСЃС‚Р°РЅРѕРІРєР° Р±Р°Р·РѕРІРѕРіРѕ РґРµРјРѕРЅСЃС‚СЂР°С†РёРѕРЅРЅРѕРіРѕ СЃРѕСЃС‚РѕСЏРЅРёСЏ РЅРµРєРѕРјРїР»РµРєС‚Р°/РѕС€РёР±РѕРє
 */
function setInitialErrorState() {
  console.log('S.Cost App: РЈСЃС‚Р°РЅРѕРІРєР° Р±Р°Р·РѕРІРѕРіРѕ СЃРѕСЃС‚РѕСЏРЅРёСЏ РѕС€РёР±РѕРє...');
  
  // РџРѕРєР°Р·С‹РІР°РµРј РјРёРіР°СЋС‰СѓСЋ С‚РѕС‡РєСѓ Р°Р»РµСЂС‚Р° РЅР° РєРЅРѕРїРєРµ РР-РІРєР»Р°РґРєРё
  if (DOM.aiAlertDot) DOM.aiAlertDot.style.display = 'inline-flex';
  
}

/**
 * Р›РѕРіРёРєР° РїРµСЂРµРєР»СЋС‡РµРЅРёСЏ РѕСЃРЅРѕРІРЅС‹С… РІРєР»Р°РґРѕРє (Р’РєР»Р°РґРєР° 1 vs Р’РєР»Р°РґРєР° 2)
 */
function setupTabSwitcher() {
  DOM.tabStandard.addEventListener('click', () => {
    switchTab('standard');
  });

  DOM.tabAI.addEventListener('click', () => {
    switchTab('ai');
  });
}

function switchTab(tabName) {
  if (tabName === 'standard') {
    DOM.tabStandard.classList.add('active');
    DOM.tabAI.classList.remove('active');
    DOM.paneStandard.classList.add('active');
    DOM.paneAI.classList.remove('active');
  } else if (tabName === 'ai') {
    DOM.tabStandard.classList.remove('active');
    DOM.tabAI.classList.add('active');
    DOM.paneStandard.classList.remove('active');
    DOM.paneAI.classList.add('active');
    
    // РЎРєСЂС‹РІР°РµРј РєСЂР°СЃРЅС‹Р№ Р°Р»РµСЂС‚-РїСѓР»СЊСЃР°С‚РѕСЂ РЅР° РєРЅРѕРїРєРµ РІРєР»Р°РґРєРё РїСЂРё РµС‘ РїРѕСЃРµС‰РµРЅРёРё
    DOM.aiAlertDot.style.display = 'none';
  }
  console.log(`S.Cost App: РџРµСЂРµРєР»СЋС‡РµРЅРёРµ РЅР° РІРєР»Р°РґРєСѓ [${tabName}]`);
}

/**
 * РџРµСЂРµС‚Р°СЃРєРёРІР°РЅРёРµ СЂР°Р·РґРµР»РёС‚РµР»СЏ РјРµР¶РґСѓ РґРµСЂРµРІРѕРј РґРѕРєСѓРјРµРЅС‚РѕРІ Рё РїСЂР°РІРѕР№ СЂР°Р±РѕС‡РµР№ РѕР±Р»Р°СЃС‚СЊСЋ.
 */
function setupSplitLayoutResize() {
  const layout = document.querySelector('.ai-split-layout');
  const handle = document.getElementById('ai-split-resize-handle');
  if (!layout || !handle) return;

  const minPaneWidth = 320;
  const step = 24;

  function getHandleWidth() {
    const value = getComputedStyle(layout).getPropertyValue('--split-handle-width').trim();
    return Number.parseFloat(value) || 16;
  }

  function setSplitLeftWidth(nextLeftWidth) {
    const rect = layout.getBoundingClientRect();
    const handleWidth = getHandleWidth();
    const availableWidth = rect.width - handleWidth;
    if (availableWidth <= minPaneWidth * 2) return;

    const maxLeftWidth = availableWidth - minPaneWidth;
    const leftWidth = Math.min(Math.max(nextLeftWidth, minPaneWidth), maxLeftWidth);
    const percent = Math.round((leftWidth / availableWidth) * 100);

    layout.style.setProperty('--split-left-width', `${Math.round(leftWidth)}px`);
    layout.style.setProperty('--split-right-width', '1fr');
    handle.setAttribute('aria-valuemin', '0');
    handle.setAttribute('aria-valuemax', '100');
    handle.setAttribute('aria-valuenow', String(percent));
  }

  function resetSplitWidth() {
    layout.style.removeProperty('--split-left-width');
    layout.style.removeProperty('--split-right-width');
    handle.setAttribute('aria-valuemin', '0');
    handle.setAttribute('aria-valuemax', '100');
    handle.setAttribute('aria-valuenow', '60');
  }

  function getCurrentLeftWidth() {
    return layout.querySelector('.split-pane-left')?.getBoundingClientRect().width || 0;
  }

  handle.setAttribute('aria-valuemin', '0');
  handle.setAttribute('aria-valuemax', '100');
  handle.setAttribute('aria-valuenow', '60');

  handle.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    event.preventDefault();

    layout.classList.add('is-resizing');
    document.body.classList.add('split-resizing');
    handle.setPointerCapture?.(event.pointerId);

    const onPointerMove = (moveEvent) => {
      const rect = layout.getBoundingClientRect();
      const nextLeftWidth = moveEvent.clientX - rect.left - getHandleWidth() / 2;
      setSplitLeftWidth(nextLeftWidth);
    };

    const stopResize = () => {
      layout.classList.remove('is-resizing');
      document.body.classList.remove('split-resizing');
      document.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerup', stopResize);
      document.removeEventListener('pointercancel', stopResize);
    };

    document.addEventListener('pointermove', onPointerMove);
    document.addEventListener('pointerup', stopResize);
    document.addEventListener('pointercancel', stopResize);
  });

  handle.addEventListener('dblclick', resetSplitWidth);

  handle.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      setSplitLeftWidth(getCurrentLeftWidth() - step);
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      setSplitLeftWidth(getCurrentLeftWidth() + step);
    }
    if (event.key === 'Home' || event.key === 'Enter') {
      event.preventDefault();
      resetSplitWidth();
    }
  });
}

/**
 * Р“Р»РѕР±Р°Р»СЊРЅС‹Р№ РјРѕСЃС‚ СЃРІСЏР·Рё РјРµР¶РґСѓ РєРѕРјРїРѕРЅРµРЅС‚Р°РјРё (Event Bridge)
 */
function setupEventBridge() {
  
  // Рђ) РљР»РёРє РїРѕ С„Р°Р№Р»Сѓ РІ Р”РµСЂРµРІРµ (РЎР»РµРІР°) РѕР±РЅРѕРІР»СЏРµС‚ РџР°РЅРµР»СЊ РњРµС‚Р°РґР°РЅРЅС‹С… (РЎРїСЂР°РІР°)
  if (window.onFileSelected) {
    window.onFileSelected((selectedNode) => {
      if (selectedNode) {
        console.log(`Event Bridge: Р’С‹Р±СЂР°РЅ С„Р°Р№Р» [${selectedNode.name}]. РћР±РЅРѕРІР»СЏРµРј РїР°РЅРµР»СЊ...`);
        updateSelectedNodeDetails(selectedNode);
        return;
      }

      console.log('Event Bridge: Р’С‹Р±РѕСЂ С„Р°Р№Р»Р° СЃРЅСЏС‚. Р’РѕР·РІСЂР°С‰Р°РµРј РїСѓСЃС‚РѕРµ СЃРѕСЃС‚РѕСЏРЅРёРµ РїР°РЅРµР»Рё.');
      if (window.initMetadataPanel) {
        window.initMetadataPanel();
      }
    });
  }

  // Р‘) РљР»РёРє РЅР° РїР»Р°РІР°СЋС‰СѓСЋ РєСЂСѓРіР»СѓСЋ РєРЅРѕРїРєСѓ РІС‹Р·С‹РІР°РµС‚ РР-С‡Р°С‚ (Drawer)
  DOM.btnTriggerAIChat.addEventListener('click', () => {
    if (window.toggleAIDrawer) window.toggleAIDrawer();
  });

}

/**
 * Р“Р»РѕР±Р°Р»СЊРЅР°СЏ РёРјРёС‚Р°С†РёСЏ/РЎРёРјСѓР»СЏС‚РѕСЂ РїСЂРѕС…РѕР¶РґРµРЅРёСЏ Р РђР“-РїР°Р№РїР»Р°Р№РЅР° РїРѕ РІСЃРµРјСѓ РґРµСЂРµРІСѓ С„Р°Р№Р»РѕРІ
 */
function triggerRAGPipelineSim() {
  if (isSimulating) {
    alert("РЎРёРјСѓР»СЏС†РёСЏ Р РђР“-РїР°Р№РїР»Р°Р№РЅР° СѓР¶Рµ Р·Р°РїСѓС‰РµРЅР°. РџРѕР¶Р°Р»СѓР№СЃС‚Р°, РґРѕР¶РґРёС‚РµСЃСЊ РµРµ РѕРєРѕРЅС‡Р°РЅРёСЏ.");
    return;
  }

  isSimulating = true;
  console.log('РЎРёРјСѓР»СЏС‚РѕСЂ: Р—Р°РїСѓСЃРє Р РђР“-РїР°Р№РїР»Р°Р№РЅР° РїРѕ РІСЃРµРјСѓ РґРµСЂРµРІСѓ...');

  // 3. РџРµСЂРµРІРѕРґРёРј РІСЃРµ СѓР·Р»С‹ РґРµСЂРµРІР° РІ СЃРѕСЃС‚РѕСЏРЅРёРµ Unpack: loading, РѕСЃС‚Р°Р»СЊРЅРѕРµ РІ РѕС‡РµСЂРµРґРё (gray)
  forEachNode(window.treeMockData, (node) => {
    node.pipeline_status.unpack = 'loading';
    node.pipeline_status.read = 'gray';
    node.pipeline_status.check = 'gray';
  });
  window.reRenderTree();
  updateActiveNodeMetadata();

  // 4. РЁР°Рі 2: Р§РµСЂРµР· 1200РјСЃ РїРµСЂРµС…РѕРґРёРј Рє С‡С‚РµРЅРёСЋ (Unpack -> green, Read -> loading)
  setTimeout(() => {
    forEachNode(window.treeMockData, (node) => {
      node.pipeline_status.unpack = 'green';
      node.pipeline_status.read = 'loading';
    });
    window.reRenderTree();
    updateActiveNodeMetadata();
  }, 1200);

  // 5. РЁР°Рі 3: Р§РµСЂРµР· 2400РјСЃ РїРµСЂРµС…РѕРґРёРј Рє РєРѕРјРїР»РµРєС‚РЅРѕСЃС‚Рё (Read -> green/yellow, Check -> loading)
  setTimeout(() => {
    forEachNode(window.treeMockData, (node) => {
      node.pipeline_status.read = 'green';
      node.pipeline_status.check = 'loading';
    });
    window.reRenderTree();
    updateActiveNodeMetadata();
  }, 2400);

  // 6. РЁР°Рі 4: Р§РµСЂРµР· 3600РјСЃ Р·Р°РІРµСЂС€Р°РµРј РІСЃС‘ РїРѕР»РЅС‹Рј СѓСЃРїРµС…РѕРј (Check -> green)
  setTimeout(() => {
    forEachNode(window.treeMockData, (node) => {
      node.pipeline_status.check = 'green';
      node.ai_metadata.error_message = null; // Р’СЃРµ РѕС€РёР±РєРё СѓСЃС‚СЂР°РЅРµРЅС‹!
      
      if (node.metadata_details) {
        // Р”РѕР±Р°РІР»СЏРµРј РєСЂР°СЃРёРІС‹Р№ Р»РѕРі РѕР± СѓСЃРїРµС€РЅРѕРј РїРѕРІС‚РѕСЂРЅРѕРј РїРµСЂРµСЂР°СЃС‡РµС‚Рµ
        node.metadata_details.logs.push({
          time: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
          stage: "РљРѕРјРїР»РµРєС‚РЅРѕСЃС‚СЊ",
          status: "green",
          text: "РџРѕРІС‚РѕСЂРЅР°СЏ РїРµСЂРµРїСЂРѕРІРµСЂРєР° РєРѕРјРїР»РµРєС‚РЅРѕСЃС‚Рё РїСЂРѕР№РґРµРЅР° СѓСЃРїРµС€РЅРѕ. РћС€РёР±РєРё СѓСЃС‚СЂР°РЅРµРЅС‹."
        });
        
        // РџРµСЂРµРІРѕРґРёРј РєРѕРјРїР»Р°РµРЅСЃ-С‚СЂРµР±РѕРІР°РЅРёСЏ РІ Р·РµР»РµРЅС‹Р№
        if (node.metadata_details.compliance) {
          node.metadata_details.compliance.forEach(c => c.status = 'green');
        }

        // РџРµСЂРµРІРѕРґРёРј РІСЃРµ РєСЂРѕСЃСЃ-СЃСЃС‹Р»РєРё РІ РЅР°Р№РґРµРЅРЅС‹Рµ
        if (node.metadata_details.crossLinks) {
          node.metadata_details.crossLinks.forEach(l => l.status = 'green');
        }
      }
    });

    window.reRenderTree();
    
    // РЎРєСЂС‹РІР°РµРј РєСЂР°СЃРЅС‹Р№ РїСѓР»СЊСЃР°С‚РѕСЂ РЅР° РєРЅРѕРїРєРµ РІРєР»Р°РґРєРё
    if (DOM.aiAlertDot) DOM.aiAlertDot.style.display = 'none';

    // РћР±РЅРѕРІР»СЏРµРј РѕС‚РєСЂС‹С‚СѓСЋ РїР°РЅРµР»СЊ РјРµС‚Р°РґР°РЅРЅС‹С…
    updateActiveNodeMetadata();

    isSimulating = false;
    console.log('РЎРёРјСѓР»СЏС‚РѕСЂ: Р“Р»РѕР±Р°Р»СЊРЅР°СЏ РїРµСЂРµРїСЂРѕРІРµСЂРєР° Р·Р°РІРµСЂС€РµРЅР° СѓСЃРїРµС…РѕРј.');
  }, 3800);
}

/**
 * Р›РѕРєР°Р»СЊРЅР°СЏ РёРјРёС‚Р°С†РёСЏ/РЎРёРјСѓР»СЏС‚РѕСЂ РїРѕРІС‚РѕСЂРЅРѕРіРѕ С‡С‚РµРЅРёСЏ РѕРґРЅРѕРіРѕ РєРѕРЅРєСЂРµС‚РЅРѕРіРѕ С„Р°Р№Р»Р°
 */
window.triggerFileRecalc = function(nodeId) {
  if (localSimulating[nodeId]) {
    alert("Пересчет этой ветки уже запущен.");
    return;
  }

  const node = findNodeById(window.treeMockData, nodeId);
  if (!node) return;

  const affectedNodes = collectNodeBranch(node);
  const updateAffectedSelection = () => {
    const activeAffectedNode = affectedNodes.find(item => item.id === window.activeTreeNodeId);
    updateSelectedNodeDetails(activeAffectedNode || node);
  };

  localSimulating[nodeId] = true;
  console.log(`S.Cost simulator: local recalculation started for branch [${nodeId}], nodes: ${affectedNodes.length}`);

  affectedNodes.forEach(item => {
    item.pipeline_status = item.pipeline_status || {};
    item.pipeline_status.unpack = 'loading';
    item.pipeline_status.read = 'gray';
    item.pipeline_status.check = 'gray';
  });
  window.reRenderTree();
  updateAffectedSelection();

  setTimeout(() => {
    affectedNodes.forEach(item => {
      item.pipeline_status = item.pipeline_status || {};
      item.pipeline_status.unpack = 'green';
      item.pipeline_status.read = 'loading';
    });
    window.reRenderTree();
    updateAffectedSelection();
  }, 800);

  setTimeout(() => {
    affectedNodes.forEach(item => {
      item.pipeline_status = item.pipeline_status || {};
      item.pipeline_status.read = 'green';
      item.pipeline_status.check = 'loading';
    });
    window.reRenderTree();
    updateAffectedSelection();
  }, 1600);

  setTimeout(() => {
    affectedNodes.forEach(item => finalizeLocalRecalcNode(item));

    window.reRenderTree();
    updateAffectedSelection();

    localSimulating[nodeId] = false;
    console.log(`S.Cost simulator: local recalculation finished for branch [${nodeId}].`);

    checkOverallStatus();
  }, 2400);
};

function collectNodeBranch(rootNode) {
  const branch = [];
  const walk = (node) => {
    if (!node) return;
    branch.push(node);
    (node.children || []).forEach(walk);
  };
  walk(rootNode);
  return branch;
}

function finalizeLocalRecalcNode(node) {
  node.pipeline_status = node.pipeline_status || {};
  node.pipeline_status.unpack = 'green';
  node.pipeline_status.read = 'green';
  node.pipeline_status.check = 'green';

  node.ai_metadata = node.ai_metadata || {};
  node.ai_metadata.error_message = null;
  node.ai_metadata.confidence = Math.max(Number(node.ai_metadata.confidence) || 0, 99);

  node.metadata_details = node.metadata_details || {};
  node.metadata_details.logs = Array.isArray(node.metadata_details.logs)
    ? node.metadata_details.logs
    : [];
  node.metadata_details.logs.push({
    time: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    stage: 'Комплектность',
    status: 'green',
    text: 'Локальный повторный RAG-пересчет завершен для выбранной ветки. Ошибки обработки устранены.'
  });

  if (Array.isArray(node.metadata_details.compliance)) {
    node.metadata_details.compliance.forEach(item => { item.status = 'green'; });
  }
  if (Array.isArray(node.metadata_details.crossLinks)) {
    node.metadata_details.crossLinks.forEach(item => { item.status = 'green'; });
  }
}

window.triggerRAGPipelineSim = triggerRAGPipelineSim;

/**
 * РђРІС‚Рѕ-С„РѕРєСѓСЃРёСЂРѕРІРєР° РЅР° РїРµСЂРІРѕР№ РѕС€РёР±РєРµ РІ РґРµСЂРµРІРµ
 */
function focusFirstErrorInTree() {
  console.log('РЎРёРјСѓР»СЏС‚РѕСЂ: РђРІС‚Рѕ-СЂР°СЃРєСЂС‹С‚РёРµ РґРµСЂРµРІР° РЅР° РїРµСЂРІРѕРј С„Р°Р№Р»Рµ СЃ РѕС€РёР±РєРѕР№...');
  
  // РС‰РµРј РїРµСЂРІС‹Р№ РїСЂРѕР±Р»РµРјРЅС‹Р№ С„Р°Р№Р». Р’ РЅР°С€РµРј СЃС‚РµР№С‚Рµ СЌС‚Рѕ xlsx СЃРјРµС‚Р° (node_1_2)
  const targetRow = document.querySelector('[data-id="node_1_2"] .tree-row');
  if (targetRow) {
    // РЎРёРјСѓР»РёСЂСѓРµРј РєР»РёРє РїРѕ СЃС‚СЂРѕРєРµ РґР»СЏ РІС‹РґРµР»РµРЅРёСЏ Рё РѕР±РЅРѕРІР»РµРЅРёСЏ РїР°РЅРµР»Рё
    targetRow.click();
    // РџР»Р°РІРЅРѕ СЃРєСЂРѕР»Р»РёРј Рє СЌР»РµРјРµРЅС‚Сѓ
    targetRow.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
}

/**
 * РђРІС‚РѕРјР°С‚РёС‡РµСЃРєРё РїРµСЂРµРІРѕРґРёС‚ РѕР±С‰РёРµ СЃС‚Р°С‚СѓСЃС‹ Gate Keeper Рё РЁР°РїРєРё РІ РЈСЃРїРµС€РЅРѕ,
 * РµСЃР»Рё РІСЃРµ С„Р°Р№Р»С‹ РІ РґРµСЂРµРІРµ СѓСЃРїРµС€РЅРѕ РїСЂРѕС€Р»Рё РїР°Р№РїР»Р°Р№РЅ.
 */
function checkOverallStatus() {
  let hasErrors = false;
  
  forEachNode(window.treeMockData, (n) => {
    if (n.pipeline_status.unpack === 'red' || n.pipeline_status.unpack === 'yellow' ||
        n.pipeline_status.read === 'red' || n.pipeline_status.read === 'yellow' ||
        n.pipeline_status.check === 'red' || n.pipeline_status.check === 'yellow') {
      hasErrors = true;
    }
  });

  if (!hasErrors) {
    console.log("РЎРёРјСѓР»СЏС‚РѕСЂ: Р’СЃРµ С„Р°Р№Р»С‹ С‡РёСЃС‚С‹! РџРµСЂРµРІРѕРґРёРј РѕР±С‰РёРµ СЃС‚Р°С‚СѓСЃС‹ Gate Keeper РІ РЈСЃРїРµС€РЅРѕ.");
    
    if (DOM.aiAlertDot) DOM.aiAlertDot.style.display = 'none';

  }
}

/**
 * Р’СЃРїРѕРјРѕРіР°С‚РµР»СЊРЅС‹Р№ РјРµС‚РѕРґ РґР»СЏ РѕР±РЅРѕРІР»РµРЅРёСЏ РІС‹Р±СЂР°РЅРЅРѕР№ РїР°РЅРµР»Рё
 */
function updateActiveNodeMetadata() {
  if (window.activeTreeNodeId) {
    const selected = findNodeById(window.treeMockData, window.activeTreeNodeId);
    if (selected) {
      updateSelectedNodeDetails(selected);
    }
  }
}

function updateSelectedNodeDetails(selectedNode) {
  if (!selectedNode) return;

  if (window.metadataPanelState?.mode === 'technical' && window.openTechnicalPipelinePanel) {
    window.openTechnicalPipelinePanel(selectedNode.id);
    return;
  }

  if (window.updateMetadataPanel) {
    window.updateMetadataPanel(selectedNode);
  }
}

/**
 * Р РµРєСѓСЂСЃРёРІРЅС‹Р№ РїРѕРёСЃРє РѕР±СЉРµРєС‚Р° СѓР·Р»Р° РІ СЃС‚СЂСѓРєС‚СѓСЂРµ РїРѕ ID
 */
function findNodeById(nodes, id) {
  for (let node of nodes) {
    if (node.id === id) return node;
    if (node.children && node.children.length > 0) {
      const found = findNodeById(node.children, id);
      if (found) return found;
    }
  }
  return null;
}

/**
 * Р РµРєСѓСЂСЃРёРІРЅС‹Р№ РѕР±С…РѕРґ РІСЃРµС… СѓР·Р»РѕРІ РґРµСЂРµРІР°
 */
function forEachNode(nodes, callback) {
  for (let node of nodes) {
    callback(node);
    if (node.children && node.children.length > 0) {
      forEachNode(node.children, callback);
    }
  }
}

// Р—Р°РЅРѕСЃРёРј РѕСЂРєРµСЃС‚СЂР°С‚РѕСЂ РІ РіР»РѕР±Р°Р»СЊРЅСѓСЋ РѕР±Р»Р°СЃС‚СЊ РІРёРґРёРјРѕСЃС‚Рё
window.DOM = DOM;
window.switchTab = switchTab;
