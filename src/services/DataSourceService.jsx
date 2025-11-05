// src/services/DataSourceService.jsx

const initialDataSources = [
    // Existing Data Sources
    {
        id: 1,
        name: 'PostgreSQL Database',
        description: 'Connect to your PostgreSQL database for structured data.',
        useCases: ['Clinical Summary', 'Patient Monitoring'],
        cloud: 'General',
        type: 'RDBMS'
    },
    {
        id: 2,
        name: 'BigQuery',
        description: 'Connect to Google BigQuery for large-scale data analysis.',
        useCases: ['Clinical Summary'],
        cloud: 'GCP',
        type: 'RDBMS'
    },
    {
        id: 3,
        name: 'AWS S3',
        description: 'Connect to Amazon S3 for object storage.',
        useCases: ['Patient Monitoring'],
        cloud: 'AWS',
        type: 'Object Storage'
    },
    // AWS Data Sources
    {
        id: 4,
        name: 'Amazon DynamoDB',
        description: 'NoSQL database for high-performance, scalable applications.',
        useCases: ['Patient Monitoring', 'Clinical Summary'],
        cloud: 'AWS',
        type: 'NoSQL'
    },
    {
        id: 5,
        name: 'Amazon RDS',
        description: 'Relational database service supporting multiple engines.',
        useCases: ['Clinical Summary'],
        cloud: 'AWS',
        type: 'RDBMS'
    },
    // Azure Data Sources
    {
        id: 6,
        name: 'Azure Cosmos DB',
        description: 'Globally distributed NoSQL database for low-latency access.',
        useCases: ['Patient Monitoring', 'Clinical Summary'],
        cloud: 'Azure',
        type: 'NoSQL'
    },
    {
        id: 7,
        name: 'Azure SQL Database',
        description: 'Managed relational database service with high availability.',
        useCases: ['Clinical Summary'],
        cloud: 'Azure',
        type: 'RDBMS'
    },
    {
        id: 8,
        name: 'Azure Blob Storage',
        description: 'Scalable object storage for unstructured data.',
        useCases: ['Patient Monitoring'],
        cloud: 'Azure',
        type: 'Object Storage'
    },
    // GCP Data Sources
    {
        id: 9,
        name: 'Cloud Firestore',
        description: 'NoSQL database for real-time data sync and scalability.',
        useCases: ['Patient Monitoring', 'Clinical Summary'],
        cloud: 'GCP',
        type: 'NoSQL'
    },
    {
        id: 10,
        name: 'Google Cloud Storage',
        description: 'Unified object storage for all data types.',
        useCases: ['Patient Monitoring'],
        cloud: 'GCP',
        type: 'Object Storage'
    }
];

const DataSourceService = {
    async getDataSources() {
        return new Promise((resolve) => {
            setTimeout(() => resolve(initialDataSources), 500);
        });
    },

    async getDataSourcesForUseCase(sector, useCaseName) {
        return new Promise((resolve) => {
            const filteredDataSources = initialDataSources.filter((ds) =>
                ds.useCases.includes(useCaseName)
            );
            setTimeout(() => resolve(filteredDataSources), 500);
        });
    }
};

export default DataSourceService;