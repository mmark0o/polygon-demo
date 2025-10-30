import { EventEmitter, Injectable } from '@angular/core';
import * as signalR from '@microsoft/signalr';
import { ToastrService } from 'ngx-toastr';
import { Notification } from '../interfaces/notification';
import { environment } from '../environments/evnironment';
import { Observable, from, of } from 'rxjs';
import { ReceiptRussianRuble } from 'lucide-angular';

@Injectable({
  providedIn: 'root'
})
export class SignalRService {
  private hubConnection: signalR.HubConnection;
  public notificationReceived = new EventEmitter<string>();
  
  constructor(private toastr: ToastrService) {
    console.log("pokrecem");
    if(this.getToken() == null || this.getToken()=="") {
      return;
    }
    this.hubConnection = new signalR.HubConnectionBuilder()
      .withUrl(`${environment.notifHubUrl}?token=${this.getToken()}`, {
        accessTokenFactory: () => this.getToken(),
        withCredentials: true,
      })
      .build();

  }


  private getToken(): string {
    console.log(sessionStorage.getItem('jwt'));
    return sessionStorage.getItem('jwt') || '';
  }

  public checkConnection(): boolean {
    return this.hubConnection != null && this.hubConnection.state === signalR.HubConnectionState.Connected;
  }

  public closeConnection(): Observable<any> {
    if (this.hubConnection) {console.log(this.hubConnection, this.getToken());
      return from(this.hubConnection.stop());
    } else {
      return of(null); 
    }
  }

  public startConnection(): Observable<void> {
    return new Observable<void>((observer) => {
      
      if (this.checkConnection()) {
        observer.next();
        observer.complete();
        return;
      }

      this.hubConnection
        .start()
        .then(() => {
          observer.next();
          observer.complete();
        })
        .catch((error) => {
          console.error('Error connecting to SignalR hub:', error);
          observer.error(error);
        });
    });
  }

  public receiveMessage(): Observable<any> {
    return new Observable<any>((observer) => {
      this.hubConnection.on('ReceiveNotification', (message: any) => {
        observer.next(message);
      });
    });
  }
}