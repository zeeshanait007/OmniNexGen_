import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import styles from './AdminPortal.module.css';
import DataSourceService from '../../services/DataSourceService';
import UseCaseService from '../../services/UseCaseService';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
    faLink, faUnlink, faSpinner, faCloud, faDatabase, faServer, faGlobe, faCube, faInfoCircle, faPlug, faCogs,
    faPlus, faPlay, faClock, faHistory, faCheckCircle, faTimesCircle
} from '@fortawesome/free-solid-svg-icons';
import ReactFlow, { addEdge, Background, Controls, MiniMap, useNodesState, useEdgesState, Handle } from 'reactflow';
import 'reactflow/dist/style.css';

// Mock Pipeline Service (in a real app, this would be a separate service)
const PipelineService = {
    createPipeline: async (sector, useCaseName, pipeline) => {
        // Mock API call to save pipeline
        return { id: Date.now().toString(), ...pipeline };
    },
    triggerPipeline: async (pipelineId) => {
        // Mock API call to trigger pipeline
        return {
            id: Date.now().toString(),
            pipelineId,
            status: 'Success',
            startTime: new Date().toISOString(),
            duration: Math.floor(Math.random() * 5000) + 1000 // Random duration between 1-6 seconds
        };
    },
    schedulePipeline: async (pipelineId, schedule) => {
        // Mock API call to schedule pipeline
        return { pipelineId, schedule };
    },
    getJobHistory: async (pipelineId) => {
        // Mock API call to get job history
        return JSON.parse(localStorage.getItem(`jobHistory-${pipelineId}`)) || [];
    }
};

// Custom Node Component for Data Sources
const DataSourceNode = ({ data }) => {
    return (
        <div className={styles.dataSourceNode}>
            <Handle type="source" position="right" style={{ background: '#6a6ab0', borderRadius: '50%' }} />
            <Handle type="target" position="left" style={{ background: '#6a6ab0', borderRadius: '50%' }} />
            <FontAwesomeIcon icon={data.icon} className={styles.nodeIcon} />
            <div className={styles.nodeLabel}>{data.label}</div>
            {data.table && <div className={styles.nodeTable}>{data.table}</div>}
        </div>
    );
};

// Custom Node Component for Join Operation
const JoinNode = ({ data }) => {
    return (
        <div className={styles.joinNode}>
            <Handle type="target" position="left" style={{ background: '#4caf50', borderRadius: '50%' }} />
            <Handle type="source" position="right" style={{ background: '#4caf50', borderRadius: '50%' }} />
            <FontAwesomeIcon icon={faCogs} className={styles.nodeIcon} />
            <div className={styles.nodeLabel}>Join</div>
            {data.on && (
                <div className={styles.joinDetails}>
                    <p>Join on: {data.on}</p>
                </div>
            )}
        </div>
    );
};

const nodeTypes = {
    dataSource: DataSourceNode,
    join: JoinNode
};

const SetupUseCase = () => {
    const { sector, useCaseName } = useParams();
    const [dataSources, setDataSources] = useState([]);
    const [connectedSources, setConnectedSources] = useState(new Set());
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [useCaseEnabled, setUseCaseEnabled] = useState(false);
    const [isToggling, setIsToggling] = useState(false);
    const [activeTab, setActiveTab] = useState('overview');

    // React Flow state
    const [nodes, setNodes, onNodesChange] = useNodesState([]);
    const [edges, setEdges, onEdgesChange] = useEdgesState([]);
    const [draggedSource, setDraggedSource] = useState(null);
    const [showJoinModal, setShowJoinModal] = useState(false);
    const [joinConfig, setJoinConfig] = useState({ source: null, target: null, on: '' });

    // Pipeline Management State
    const [pipelines, setPipelines] = useState([]);
    const [selectedPipeline, setSelectedPipeline] = useState(null);
    const [showCreatePipelineModal, setShowCreatePipelineModal] = useState(false);
    const [pipelineForm, setPipelineForm] = useState({ title: '', description: '' });
    const [jobHistory, setJobHistory] = useState([]);
    const [showJobHistoryModal, setShowJobHistoryModal] = useState(false);
    const [scheduleForm, setScheduleForm] = useState({ frequency: 'daily', time: '00:00' });
    const [showScheduleModal, setShowScheduleModal] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const dataSourceData = await DataSourceService.getDataSourcesForUseCase(sector, useCaseName);
                const updatedDataSources = dataSourceData.map((ds) => {
                    if (ds.name === 'PostgreSQL Database' || ds.name === 'BigQuery') {
                        return {
                            ...ds,
                            tables: [
                                { id: `${ds.id}-patients`, name: 'patients' },
                                { id: `${ds.id}-appointments`, name: 'appointments' },
                                { id: `${ds.id}-diagnoses`, name: 'diagnoses' },
                                { id: `${ds.id}-medications`, name: 'medications' },
                                { id: `${ds.id}-lab_results`, name: 'lab_results' }
                            ]
                        };
                    }
                    return ds;
                });
                setDataSources(updatedDataSources);

                const useCaseData = await UseCaseService.getUseCases();
                const currentUseCase = useCaseData[sector]?.find((uc) => uc.name === useCaseName);
                if (currentUseCase) {
                    setUseCaseEnabled(currentUseCase.enabled);
                }
            } catch (err) {
                setError(err.message || 'Failed to load data.');
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [sector, useCaseName]);

    const handleDataSourceConnect = (dataSourceId) => {
        const updatedConnections = new Set(connectedSources);
        if (updatedConnections.has(dataSourceId)) {
            updatedConnections.delete(dataSourceId);
        } else {
            updatedConnections.add(dataSourceId);
        }
        setConnectedSources(updatedConnections);
        alert(`Toggled connection to data source ID: ${dataSourceId}`);
    };

    const handleToggleUseCase = async () => {
        const confirmed = window.confirm(
            `Are you sure you want to ${useCaseEnabled ? 'disable' : 'enable'} the "${useCaseName}" use case?`
        );
        if (!confirmed) return;

        setIsToggling(true);
        try {
            await UseCaseService.toggleUseCase(sector, useCaseName);
            setUseCaseEnabled(!useCaseEnabled);
        } catch (err) {
            setError(err.message || 'Failed to toggle use case.');
        } finally {
            setIsToggling(false);
        }
    };

    const cloudIcons = {
        General: faDatabase,
        GCP: faServer,
        AWS: faGlobe,
        Azure: faCube
    };

    // Drag-and-Drop Handlers for ETL
    const onDragStart = (event, source, table = null) => {
        setDraggedSource({ source, table });
        event.dataTransfer.effectAllowed = 'move';
    };

    const onDrop = (event) => {
        event.preventDefault();
        if (!draggedSource) return;

        const { source, table } = draggedSource;

        const reactFlowBounds = event.currentTarget.getBoundingClientRect();
        const position = {
            x: event.clientX - reactFlowBounds.left,
            y: event.clientY - reactFlowBounds.top
        };

        const newNode = {
            id: table ? `table-${table.id}` : `dataSource-${source.id}`,
            type: 'dataSource',
            position,
            data: {
                label: source.name,
                table: table ? table.name : null,
                icon: cloudIcons[source.cloud] || faCloud
            }
        };

        setNodes((nds) => nds.concat(newNode));
        setDraggedSource(null);
    };

    const onDragOver = (event) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
    };

    const onConnect = useCallback((params) => {
        const sourceNode = nodes.find((node) => node.id === params.source);
        const targetNode = nodes.find((node) => node.id === params.target);

        if (sourceNode.type === 'dataSource' && targetNode.type === 'dataSource') {
            setJoinConfig({ source: params.source, target: params.target, on: '' });
            setShowJoinModal(true);
        } else {
            setEdges((eds) => addEdge({ ...params, animated: true }, eds));
        }
    }, [nodes, setEdges]);

    const handleJoinSubmit = () => {
        const { source, target, on } = joinConfig;
        if (!on) {
            alert('Please specify a join condition.');
            return;
        }

        const sourceNode = nodes.find((node) => node.id === source);
        const targetNode = nodes.find((node) => node.id === target);

        const joinNodeId = `join-${source}-${target}`;
        const joinNode = {
            id: joinNodeId,
            type: 'join',
            position: {
                x: (sourceNode.position.x + targetNode.position.x) / 2,
                y: (sourceNode.position.y + targetNode.position.y) / 2 + 50
            },
            data: { on }
        };

        setNodes((nds) => nds.concat(joinNode));

        const newEdges = [
            { id: `e-${source}-${joinNodeId}`, source, target: joinNodeId, animated: true },
            { id: `e-${joinNodeId}-${target}`, source: joinNodeId, target, animated: true }
        ];

        setEdges((eds) => eds.concat(newEdges));
        setShowJoinModal(false);
    };

    // Pipeline Management Handlers
    const handleCreatePipeline = async () => {
        if (!pipelineForm.title || !pipelineForm.description) {
            alert('Please provide a title and description for the pipeline.');
            return;
        }

        const pipeline = {
            title: pipelineForm.title,
            description: pipelineForm.description,
            nodes,
            edges,
            createdAt: new Date().toISOString()
        };

        try {
            const newPipeline = await PipelineService.createPipeline(sector, useCaseName, pipeline);
            setPipelines([...pipelines, newPipeline]);
            setSelectedPipeline(newPipeline);
            setShowCreatePipelineModal(false);
            setPipelineForm({ title: '', description: '' });
        } catch (err) {
            alert('Failed to create pipeline: ' + err.message);
        }
    };

    const handleTriggerPipeline = async () => {
        if (!selectedPipeline) {
            alert('Please select a pipeline to trigger.');
            return;
        }

        try {
            const job = await PipelineService.triggerPipeline(selectedPipeline.id);
            const updatedHistory = [...jobHistory, job];
            setJobHistory(updatedHistory);
            localStorage.setItem(`jobHistory-${selectedPipeline.id}`, JSON.stringify(updatedHistory));
            alert(`Pipeline "${selectedPipeline.title}" triggered successfully!`);
        } catch (err) {
            alert('Failed to trigger pipeline: ' + err.message);
        }
    };

    const handleSchedulePipeline = async () => {
        if (!selectedPipeline) {
            alert('Please select a pipeline to schedule.');
            return;
        }

        try {
            await PipelineService.schedulePipeline(selectedPipeline.id, scheduleForm);
            setShowScheduleModal(false);
            alert(`Pipeline "${selectedPipeline.title}" scheduled ${scheduleForm.frequency} at ${scheduleForm.time}!`);
        } catch (err) {
            alert('Failed to schedule pipeline: ' + err.message);
        }
    };

    const handleSelectPipeline = (pipelineId) => {
        const pipeline = pipelines.find(p => p.id === pipelineId);
        setSelectedPipeline(pipeline);
        setNodes(pipeline?.nodes || []);
        setEdges(pipeline?.edges || []);
        // Fetch job history for the selected pipeline
        if (pipeline) {
            PipelineService.getJobHistory(pipeline.id).then((history) => {
                setJobHistory(history);
            });
        } else {
            setJobHistory([]);
        }
    };

    if (loading) {
        return (
            <div className={styles.adminSection}>
                <div className={styles.loadingSpinner}>
                    <FontAwesomeIcon icon={faSpinner} spin size="2x" />
                    <p>Loading data...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return <p className={styles.adminSection}>Error: {error}</p>;
    }

    const groupedDataSources = dataSources.reduce((acc, ds) => {
        acc[ds.cloud] = acc[ds.cloud] || [];
        acc[ds.cloud].push(ds);
        return acc;
    }, {});

    const connectedDataSources = Object.entries(groupedDataSources).reduce((acc, [cloud, sources]) => {
        const connected = sources.filter((ds) => connectedSources.has(ds.id));
        if (connected.length > 0) {
            acc[cloud] = connected;
        }
        return acc;
    }, {});

    return (
        <div className={styles.adminSection}>
            <div className={styles.sectionHeader}>
                <h2>
                    {useCaseName} Setup ({sector.charAt(0).toUpperCase() + sector.slice(1)})
                </h2>
            </div>

            {/* Tabs Navigation */}
            <div className={styles.tabContainer}>
                <div
                    className={`${styles.tab} ${activeTab === 'overview' ? styles.tabActive : ''}`}
                    onClick={() => setActiveTab('overview')}
                >
                    <FontAwesomeIcon icon={faInfoCircle} className={styles.tabIcon} />
                    Overview
                </div>
                <div
                    className={`${styles.tab} ${activeTab === 'dataConnectors' ? styles.tabActive : ''}`}
                    onClick={() => setActiveTab('dataConnectors')}
                >
                    <FontAwesomeIcon icon={faPlug} className={styles.tabIcon} />
                    Data Connectors
                </div>
                <div
                    className={`${styles.tab} ${activeTab === 'etl' ? styles.tabActive : ''}`}
                    onClick={() => setActiveTab('etl')}
                >
                    <FontAwesomeIcon icon={faCogs} className={styles.tabIcon} />
                    ETL
                </div>
            </div>

            {/* Tab Content */}
            <div className={styles.tabContent}>
                {/* Overview Tab */}
                {activeTab === 'overview' && (
                    <div className={styles.tabPane}>
                        <p className={styles.tabDescription}>
                            Configure and connect data sources to enable this use case.
                        </p>
                        <div className={styles.controlPanel}>
                            <div className={styles.statusContainer}>
                                <span className={`${styles.useCaseStatus} ${useCaseEnabled ? styles.statusEnabled : styles.statusDisabled}`}>
                                    Status: {useCaseEnabled ? 'Enabled' : 'Disabled'}
                                </span>
                                <button
                                    className={`${useCaseEnabled ? styles.disableBtn : styles.enableBtn} ${isToggling ? styles.buttonLoading : ''}`}
                                    onClick={handleToggleUseCase}
                                    disabled={isToggling}
                                >
                                    {isToggling ? (
                                        <FontAwesomeIcon icon={faSpinner} spin />
                                    ) : (
                                        useCaseEnabled ? 'Disable Use Case' : 'Enable Use Case'
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Data Connectors Tab */}
                {activeTab === 'dataConnectors' && (
                    <div className={styles.tabPane}>
                        <div className={styles.dataSourcesHeader}>
                            <h3>Available Data Sources</h3>
                        </div>
                        {Object.keys(groupedDataSources).length === 0 ? (
                            <p className={styles.noDataMessage}>No data sources available for this use case.</p>
                        ) : (
                            <div className={styles.dataSourceGroups}>
                                {Object.entries(groupedDataSources).map(([cloud, sources]) => (
                                    <div key={cloud} className={styles.dataSourceGroup}>
                                        <div className={styles.groupHeader}>
                                            <FontAwesomeIcon icon={cloudIcons[cloud] || faCloud} className={styles.groupIcon} />
                                            <h4>{cloud}</h4>
                                        </div>
                                        <div className={styles.dataSourceTiles}>
                                            {sources.map((dataSource) => (
                                                <div
                                                    key={dataSource.id}
                                                    className={`${styles.dataSourceTile} ${connectedSources.has(dataSource.id) ? styles.dataSourceConnected : ''}`}
                                                >
                                                    <div className={styles.tileHeader}>
                                                        <FontAwesomeIcon
                                                            icon={cloudIcons[cloud] || faCloud}
                                                            className={styles.tileIcon}
                                                        />
                                                        <h5>{dataSource.name}</h5>
                                                    </div>
                                                    <p className={styles.tileDescription}>{dataSource.description}</p>
                                                    <p className={styles.tileType}>Type: {dataSource.type}</p>
                                                    <button
                                                        onClick={() => handleDataSourceConnect(dataSource.id)}
                                                        className={`${styles.connectBtn} ${connectedSources.has(dataSource.id) ? styles.connected : ''}`}
                                                    >
                                                        <FontAwesomeIcon
                                                            icon={connectedSources.has(dataSource.id) ? faUnlink : faLink}
                                                            className={styles.connectIcon}
                                                        />
                                                        {connectedSources.has(dataSource.id) ? 'Disconnect' : 'Connect'}
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* ETL Tab */}
                {activeTab === 'etl' && (
                    <div className={styles.tabPane}>
                        <div className={styles.etlContainer}>
                            <div className={styles.etlSidebar}>
                                <h3>Data Sources</h3>
                                {Object.keys(connectedDataSources).length === 0 ? (
                                    <p className={styles.noDataMessage}>No connected data sources. Please connect data sources in the Data Connectors tab.</p>
                                ) : (
                                    Object.entries(connectedDataSources).map(([cloud, sources]) => (
                                        <div key={cloud} className={styles.etlSourceGroup}>
                                            <div className={styles.groupHeader}>
                                                <FontAwesomeIcon icon={cloudIcons[cloud] || faCloud} className={styles.groupIcon} />
                                                <h4>{cloud}</h4>
                                            </div>
                                            {sources.map((dataSource) => (
                                                <div key={dataSource.id} className={styles.etlSourceItem}>
                                                    <div
                                                        className={styles.etlSourceHeader}
                                                        draggable
                                                        onDragStart={(event) => onDragStart(event, dataSource)}
                                                    >
                                                        <FontAwesomeIcon icon={cloudIcons[cloud] || faCloud} className={styles.sourceIcon} />
                                                        <span>{dataSource.name}</span>
                                                    </div>
                                                    {dataSource.tables && (
                                                        <div className={styles.etlTableList}>
                                                            {dataSource.tables.map((table) => (
                                                                <div
                                                                    key={table.id}
                                                                    className={styles.etlTableItem}
                                                                    draggable
                                                                    onDragStart={(event) => onDragStart(event, dataSource, table)}
                                                                >
                                                                    <span>{table.name}</span>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    ))
                                )}
                            </div>
                            <div className={styles.etlCanvas}>
                                <div className={styles.pipelineControls}>
                                    <button
                                        className={styles.createPipelineBtn}
                                        onClick={() => setShowCreatePipelineModal(true)}
                                    >
                                        <FontAwesomeIcon icon={faPlus} className={styles.controlIcon} />
                                        Create Pipeline
                                    </button>
                                    {pipelines.length > 0 && (
                                        <div className={styles.pipelineSelector}>
                                            <select
                                                value={selectedPipeline?.id || ''}
                                                onChange={(e) => handleSelectPipeline(e.target.value)}
                                            >
                                                <option value="">Select a Pipeline</option>
                                                {pipelines.map(pipeline => (
                                                    <option key={pipeline.id} value={pipeline.id}>
                                                        {pipeline.title}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    )}
                                    {selectedPipeline && (
                                        <div className={styles.pipelineActions}>
                                            <button
                                                className={styles.triggerPipelineBtn}
                                                onClick={handleTriggerPipeline}
                                            >
                                                <FontAwesomeIcon icon={faPlay} className={styles.controlIcon} />
                                                Trigger Pipeline
                                            </button>
                                            <button
                                                className={styles.schedulePipelineBtn}
                                                onClick={() => setShowScheduleModal(true)}
                                            >
                                                <FontAwesomeIcon icon={faClock} className={styles.controlIcon} />
                                                Schedule Pipeline
                                            </button>
                                            <button
                                                className={styles.historyPipelineBtn}
                                                onClick={() => setShowJobHistoryModal(true)}
                                            >
                                                <FontAwesomeIcon icon={faHistory} className={styles.controlIcon} />
                                                History
                                            </button>
                                        </div>
                                    )}
                                </div>
                                {nodes.length === 0 && !selectedPipeline && (
                                    <div className={styles.etlInstruction}>
                                        <p>Drag data sources or tables from the sidebar to the canvas. To connect two nodes, drag from the right handle of one node to the left handle of another.</p>
                                    </div>
                                )}
                                <ReactFlow
                                    nodes={nodes}
                                    edges={edges}
                                    onNodesChange={onNodesChange}
                                    onEdgesChange={onEdgesChange}
                                    onConnect={onConnect}
                                    onDrop={onDrop}
                                    onDragOver={onDragOver}
                                    nodeTypes={nodeTypes}
                                    fitView
                                >
                                    <Background variant="dots" gap={16} size={1} color="#e0e0e0" />
                                    <Controls />
                                    <MiniMap nodeColor={(node) => (node.type === 'join' ? '#4caf50' : '#6a6ab0')} />
                                </ReactFlow>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Create Pipeline Modal */}
            {showCreatePipelineModal && (
                <div className={styles.modalOverlay}>
                    <div className={styles.modal}>
                        <h3>Create Pipeline</h3>
                        <p>Enter the details for your new ETL pipeline.</p>
                        <input
                            type="text"
                            value={pipelineForm.title}
                            onChange={(e) => setPipelineForm({ ...pipelineForm, title: e.target.value })}
                            placeholder="Pipeline Title"
                            className={styles.modalInput}
                        />
                        <textarea
                            value={pipelineForm.description}
                            onChange={(e) => setPipelineForm({ ...pipelineForm, description: e.target.value })}
                            placeholder="Pipeline Description"
                            className={styles.modalInput}
                            rows="4"
                        />
                        <div className={styles.modalActions}>
                            <button
                                onClick={() => setShowCreatePipelineModal(false)}
                                className={styles.modalCancelBtn}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleCreatePipeline}
                                className={styles.modalSubmitBtn}
                            >
                                Create
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Schedule Pipeline Modal */}
            {showScheduleModal && (
                <div className={styles.modalOverlay}>
                    <div className={styles.modal}>
                        <h3>Schedule Pipeline</h3>
                        <p>Schedule the pipeline to run automatically.</p>
                        <div className={styles.scheduleForm}>
                            <label>Frequency:</label>
                            <select
                                value={scheduleForm.frequency}
                                onChange={(e) => setScheduleForm({ ...scheduleForm, frequency: e.target.value })}
                            >
                                <option value="daily">Daily</option>
                                <option value="weekly">Weekly</option>
                                <option value="monthly">Monthly</option>
                            </select>
                        </div>
                        <div className={styles.scheduleForm}>
                            <label>Time:</label>
                            <input
                                type="time"
                                value={scheduleForm.time}
                                onChange={(e) => setScheduleForm({ ...scheduleForm, time: e.target.value })}
                            />
                        </div>
                        <div className={styles.modalActions}>
                            <button
                                onClick={() => setShowScheduleModal(false)}
                                className={styles.modalCancelBtn}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSchedulePipeline}
                                className={styles.modalSubmitBtn}
                            >
                                Schedule
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Job History Modal */}
            {showJobHistoryModal && (
                <div className={styles.modalOverlay}>
                    <div className={styles.jobHistoryModal}>
                        <h3>
                            <FontAwesomeIcon icon={faHistory} className={styles.groupIcon} />
                            Job History for {selectedPipeline?.title}
                        </h3>
                        {jobHistory.length === 0 ? (
                            <p className={styles.noDataMessage}>No jobs have been run for this pipeline.</p>
                        ) : (
                            <div className={styles.jobHistoryList}>
                                {jobHistory.map(job => (
                                    <div key={job.id} className={styles.jobHistoryItem}>
                                        <div className={styles.jobStatus}>
                                            <FontAwesomeIcon
                                                icon={job.status === 'Success' ? faCheckCircle : faTimesCircle}
                                                className={job.status === 'Success' ? styles.jobSuccess : styles.jobFailed}
                                            />
                                            <span>{job.status}</span>
                                        </div>
                                        <div className={styles.jobDetails}>
                                            <p>Start Time: {new Date(job.startTime).toLocaleString()}</p>
                                            <p>Duration: {job.duration}ms</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                        <div className={styles.modalActions}>
                            <button
                                onClick={() => setShowJobHistoryModal(false)}
                                className={styles.modalCancelBtn}
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Join Configuration Modal */}
            {showJoinModal && (
                <div className={styles.modalOverlay}>
                    <div className={styles.modal}>
                        <h3>Configure Join</h3>
                        <p>Select the column to join on:</p>
                        <input
                            type="text"
                            value={joinConfig.on}
                            onChange={(e) => setJoinConfig({ ...joinConfig, on: e.target.value })}
                            placeholder="e.g., patient_id"
                            className={styles.modalInput}
                        />
                        <div className={styles.modalActions}>
                            <button onClick={() => setShowJoinModal(false)} className={styles.modalCancelBtn}>
                                Cancel
                            </button>
                            <button onClick={handleJoinSubmit} className={styles.modalSubmitBtn}>
                                Apply
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SetupUseCase;