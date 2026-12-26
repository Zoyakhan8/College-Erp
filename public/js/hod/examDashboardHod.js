const chartElement = document.getElementById("examChart");

const chartData = JSON.parse(chartElement.dataset.chart);

const monthlyExam = {
    chart: {
        type: "bar",
        height: 350,
        stacked: true,
        toolbar: {
            show: false
        }
    },

    series: [
        {
            name: "Internal",
            data: chartData.internal
        },
        {
            name: "Mid Semester",
            data: chartData.midSemester
        },
        {
            name: "Practical",
            data: chartData.practical
        },
        {
            name: "End Semester",
            data: chartData.endSemester
        }
    ],
    colors: [
        "#5c2064",
        "#e04c11",
        "#ffd166",
        "#77a160"
    ],
    xaxis: {
        categories: chartData.months
    },

    yaxis: {
        title: {
            text: "Number of Exams"
        }
    },

    legend: {
        position: "top",
        horizontalAlign: "right"
    },

    plotOptions: {
        bar: {
            borderRadius: 5,
            columnWidth: "55%"
        }
    },

    dataLabels: {
        enabled: false
    },
     tooltip: {
        shared: true,
        intersect: false
    },
    title: {
        text: "Monthly Exam Distribution",
        align: "left",
        style: {
            fontSize: "18px",
            fontWeight: 600
        }
    }
};

new ApexCharts(chartElement, monthlyExam).render();