const data = JSON.parse(
    document.getElementById("chartData").textContent
);

const examChartoptions = {
    chart: {
        type: "line",
        height: 300,
        toolbar: {
            show: false
        },
        zoom: {
            enabled: false
        }
    },

    series: [
        {
            name: "Upcoming",
            data: data.map(d => d.Upcoming)
        },
        {
            name: "Ongoing",
            data: data.map(d => d.Ongoing)
        },
        {
            name: "Completed",
            data: data.map(d => d.Completed)
        },
        {
            name: "Published",
            data: data.map(d => d.Published)
        },
        {
            name: "Cancelled",
            data: data.map(d => d.Cancelled)
        }
    ],

    xaxis: {
        categories: data.map(d => d.month)
    },

    stroke: {
        width: 3,
        curve: "smooth"
    },

    markers: {
        size: 5,
        hover: {
            size: 8
        }
    },

    colors: [
        "#3b82f6", // Upcoming
        "#f59e0b", // Ongoing
        "#22c55e", // Completed
        "#8b5cf6", // Published
        "#ef4444"  // Cancelled
    ],

    title: {
        text: "Monthly Exam Status",
        align: "left",
        style: {
            fontSize: "18px",
            fontWeight: 600
        }
    },

    grid: {
        borderColor: "#e5e7eb"
    },

    legend: {
        position: "top",
        horizontalAlign: "right"
    },

    dataLabels: {
        enabled: false
    },

    tooltip: {
        shared: true,
        intersect: false
    },

    yaxis: {
        title: {
            text: "Number of Exams"
        },
        min: 0
    }
};

new ApexCharts(
    document.querySelector("#examStatusChart"),
    examChartoptions
).render();