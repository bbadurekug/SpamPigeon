import { Injectable } from '@angular/core';
import { enviroment } from '../../../enviroments/enviroment';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { HttpClient, httpResource } from '@angular/common/http';
import { rxResource } from '@angular/core/rxjs-interop';


export interface Nest {
  Id: number;
  Name: string;
  ImageData: string;
  OwnerId: number;
  Members: number[];
}


@Injectable({
  providedIn: 'root'
})

export class Nests {

  private apiUrl = enviroment.apiUrl;

  private userNestSubject = new BehaviorSubject<Nest[]>([]);
  public userNests$ = this.userNestSubject.asObservable();

  constructor(private http: HttpClient) {}

  getUserNests(id: number | null): Observable<Nest[]> {
    return this.http.get<Nest[]>(`${this.apiUrl}/nests?Members=${id}`)
      .pipe(
        tap(Nests => this.userNestSubject.next(Nests))
    );
  }

  userNestsResouce = (id : number | null) => rxResource({
    params: () => ({ id: id }),
  
    stream: ({ params }) => this.http.get<Nest[]>(
      `${this.apiUrl}/nests?Members=${id}`
    )
  });

  addNest(ownerId: number | null, nestName: string, nestImageData: string | null): Observable<Nest> {
    return this.http.post<Nest>(`${this.apiUrl}/nests`, { ownerId, nestName, nestImageData }).pipe(
      tap(() => {
        this.getUserNests(ownerId).subscribe();
      })
    );
  }

}
