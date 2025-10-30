import { Component, OnInit, AfterViewInit } from '@angular/core';
import { Chart } from 'chart.js';
import { BarChartService } from '../../services/bar-chart.service';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-bar-chart',
  templateUrl: './bar-chart.component.html',
  styleUrls: ['./bar-chart.component.css']
})
export class BarChartComponent implements AfterViewInit {

  ctx: HTMLCanvasElement;
  ctx2: HTMLCanvasElement;

  projekatId:number;

  myChart: Chart;
  mySecondChart: Chart;

  raw_data: any;
  data_main: any;
  data_second: any;

  constructor(private route: ActivatedRoute, private barchartService:BarChartService) { }

  ngAfterViewInit(): void {
    //get project id
    this.route.params.subscribe((params) => {
      let id = +params['id'];
      this.projekatId = id;
    });

    this.ctx = document.getElementById('myBarChart') as HTMLCanvasElement;
    this.ctx2 = document.getElementById('mySecondBarChart') as HTMLCanvasElement;
    this.loadData(this.projekatId);
    //this.createChart();
  }

  loadData(projekatId: number): void {
    if(this.projekatId==null)
    {
      console.log('Nije ucitan id projekta!!!');
      return; 
    }
    this.barchartService.getHistogram(projekatId).subscribe(
      response => {
        this.raw_data = response;
        console.log(this.raw_data);
        this.parseData();
        this.createChart();
      },
      error => {
        console.error('Error when loading bar chart data!', error);
        this.raw_data = null
        this.data_main = null
        this.data_second = null
      }
    );
  }

  parseData(): void {
    if(this.raw_data == null)
      return;

    console.log("Parsing barchart data...")
    this.data_main = {
      labels: this.raw_data['labels'],
      datasets: [
        {
          label: 'Low',
          data: this.raw_data['datasetLow'],
          backgroundColor: 'green',
        },
        {
          label: 'Medium',
          data: this.raw_data['datasetMedium'],
          backgroundColor: 'yellow',
        },
        {
          label: 'High',
          data: this.raw_data['datasetHigh'],
          backgroundColor: 'red',
        }
      ]
    }
    console.log(this.data_main)

    this.data_second = {
      datasets: [
        {
          label: 'Low',
          data: this.raw_data['datasetLow'],
          backgroundColor: 'rgba(0,0,0,0)',
        },
        {
          label: 'Medium',
          data: this.raw_data['datasetMedium'],
          backgroundColor: 'rgba(0,0,0,0)',
        },
        {
          label: 'High',
          data: this.raw_data['datasetHigh'],
          backgroundColor: 'rgba(0,0,0,0)',
        }
      ]
    }
    console.log(this.data_second)

  }

  createChart() {
    console.log("Drawing chart...")
    if(this.myChart != null)
      this.myChart.destroy();
    
    if(this.mySecondChart != null)
      this.myChart.destroy();

    if(this.data_main == null || this.data_second == null)
    {
      console.log('No data to draw!!!');
      return;
    }

    const scrollable_div = document.getElementById('scroll_container');
    if(scrollable_div != null){
      let new_width = this.data_main['labels'].length * 150 - 40;
      scrollable_div.style.width = `calc(${new_width}px)`;
    }

    this.myChart = new Chart(this.ctx, {
      type: 'bar',
      data: this.data_main/*{
        labels: ['user1', 'usermax13char', 'user3'], // , 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 9,2,2,2,2,2,2,2,2,2,2,2,2,2,2
        datasets: [
          {
            label: 'Low',
            data: [5, 2, 3],
            backgroundColor: 'green',
          },
          {
            label: 'Medium',
            data: [1, 3, 2],
            backgroundColor: 'yellow',
          },
          {
            label: 'High',
            data: [0, 2, 3],
            backgroundColor: 'red',
          }
        ]
      }*/, 
      options: {
        maintainAspectRatio: false,
        layout: {
          padding: {
            top: 11
          }
        },
        plugins: {
          legend: {
            display: false
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              display: false
            },
            border: {
              display: false
            }
          }
        }
      }
    });

    
    this.mySecondChart = new Chart(this.ctx2, {
      type: 'bar',
      data: this.data_second/*{
        datasets: [
          {
            label: 'Low',
            data: [5, 2, 3],
            backgroundColor: 'rgba(0,0,0,0)' // Invisible bars
          },
          {
            label: 'Medium',
            data: [1, 3, 2],
            backgroundColor: 'rgba(0,0,0,0)' // Invisible bars
          },
          {
            label: 'High',
            data: [0, 2, 3],
            backgroundColor: 'rgba(0,0,0,0)' // Invisible bars
          }
        ]
      }*/,
      options: {
        maintainAspectRatio: false,
        layout: {
          padding: {
            bottom: 36
          }
        },
        plugins: {
          legend: {
            display: false
          }
        },
        scales: {
          x: {
            ticks: {
              display: false
            },
            grid: {
              display: false
            }
          },
          y: {
            beginAtZero: true,
            afterFit: (c) => {
              c.width = 50;
            }
          }
        }
      }
    });
  }
}
