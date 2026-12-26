const designationData=JSON.parse(
    document.getElementById("designationData").textContent
)
const facultyOptions = {
    chart: {
        type: 'bar',
        height: 310,
    },
    colors: [
        "#5c2064",
        "#e04c11",
        "#ffd166",
        "#77a160",
        "#5c2064",
        "#e04c11",
        "#ffd166",
        "#77a160"
    ],
    series: [{
        name: 'Faculty',
        data: designationData.map(item => item.total)
    }],
    plotOptions:{
        bar: {
            distributed: true,
            borderRadius: 6,
            columnWidth: '30%', 
        }
    },
    xaxis: {
        categories: designationData.map(item => item._id)
    },
    title: {
        text: 'Faculty by Designation',
        style:{
            fontSize: "16px",
            fontWeight: 600,
            color:"#404040"
        }
    }
    
};
const facultyChart = new ApexCharts(document.querySelector("#designationChart"),
    facultyOptions)
facultyChart.render();